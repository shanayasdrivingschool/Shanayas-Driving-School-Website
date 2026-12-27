-- Run after both Ontendo migrations. Fixtures and all queue mutations roll back.
-- This test makes no HTTP requests and cannot publish a test CRM lead.
begin;
create function pg_temp.check_true(ok boolean, label text) returns void language plpgsql as $$
begin if ok is distinct from true then raise exception 'Check failed: %', label; end if; end;
$$;
select pg_temp.check_true(not exists(select 1 from public.ontendo_lead_queue where status in ('pending','processing')), 'rehearsal requires an idle queue');
create temp table fixture as select public.submit_lead_with_ontendo(
 'contact','Test fixture',null,null,'/ontendo-sql-test','new','{"client_lead_id":"ontendo-details-test"}',
 '{"full_name":"Test fixture","submitted_at":"2099-01-01T00:00:00Z","answers":[{"question":"Example","answer":"Yes"}]}'
)->>'id' as id;
select pg_temp.check_true((select (q.body->>'submitted_at')::timestamptz=l.created_at
 from public.ontendo_lead_queue q join public.leads l on l.id=q.lead_id where q.lead_id=(select id::uuid from fixture)), 'saved timestamp overrides browser timestamp');
create temp table original as select body from public.ontendo_lead_queue where lead_id=(select id::uuid from fixture);
select public.submit_lead_with_ontendo('contact','Test fixture',null,null,'/ontendo-sql-test','new','{"client_lead_id":"ontendo-details-test"}','{"full_name":"Changed"}');
select pg_temp.check_true((select q.body=o.body from public.ontendo_lead_queue q, original o where q.lead_id=(select id::uuid from fixture)), 'duplicate submission retains timestamp and answers');
create temp table first_claim as select * from public.claim_ontendo_leads(5);
select pg_temp.check_true((select count(*)=1 from first_claim), 'one fixture claimed');
select pg_temp.check_true((select count(*)=0 from public.claim_ontendo_leads(5)), 'concurrent invocation cannot claim');
select public.finish_ontendo_batch('00000000-0000-4000-8000-000000000000',null);
select pg_temp.check_true((select claim_token=(select claim_token from first_claim) from public.ontendo_delivery_control), 'stale worker cannot release batch');
select public.finish_ontendo_batch((select claim_token from first_claim),now()+interval '120 seconds');
select pg_temp.check_true((select next_run_at>=now()+interval '120 seconds' from public.ontendo_delivery_control), 'key-wide Retry-After preserved');
update public.ontendo_lead_queue set status='pending',next_attempt_at=now(),locked_until=null where lead_id=(select id::uuid from fixture);
select pg_temp.check_true((select count(*)=0 from public.claim_ontendo_leads(5)), 'cooldown blocks other due leads');
update public.ontendo_delivery_control set next_run_at=now()-interval '1 second';
create temp table retry_claim as select * from public.claim_ontendo_leads(5);
select pg_temp.check_true((select a.lead_id=b.lead_id and a.body=b.body and a.claim_token<>b.claim_token from first_claim a,retry_claim b), 'retry preserves key and complete body');
update public.ontendo_lead_queue set locked_until=now()-interval '1 second' where lead_id=(select id::uuid from fixture);
update public.ontendo_delivery_control set next_run_at=now()-interval '1 second';
select pg_temp.check_true((select count(*)=1 from public.claim_ontendo_leads(5)), 'expired batch recovers');
select pg_temp.check_true(not has_table_privilege('anon','public.ontendo_delivery_control','SELECT'), 'control is private');
select pg_temp.check_true(not has_function_privilege('authenticated','public.finish_ontendo_batch(uuid,timestamptz)','EXECUTE'), 'finish is server only');
rollback;
