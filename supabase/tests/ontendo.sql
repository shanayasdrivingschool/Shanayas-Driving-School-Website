-- Run against a disposable local database after the existing lead/coupon schema
-- and 20261226010000_ontendo_leads.sql. No network requests. Fixtures roll back.
begin;
create function pg_temp.assert_true(value boolean, label text) returns void language plpgsql as $$
begin
  if value is distinct from true then raise exception 'Assertion failed: %', label; end if;
end;
$$;

create temp table first_submission as select public.submit_lead_with_ontendo(
  'contact','Test Learner','learner@example.test','2505550123','/contact','new',
  '{"client_lead_id":"test-stable","message":"hello"}', '{"full_name":"Test Learner"}'
) as result;
create temp table repeated_submission as select public.submit_lead_with_ontendo(
  'contact','Test Learner','learner@example.test','2505550123','/contact','new',
  '{"client_lead_id":"test-stable","message":"hello"}', '{"full_name":"Test Learner"}'
) as result;
select pg_temp.assert_true((select result->>'duplicate' = 'false' from first_submission), 'first submission');
select pg_temp.assert_true((select result->>'duplicate' = 'true' from repeated_submission), 'duplicate recognized');
select pg_temp.assert_true((select a.result->>'id' = b.result->>'id' from first_submission a, repeated_submission b), 'stable saved ID');
select pg_temp.assert_true((select count(*)=1 from public.ontendo_lead_queue), 'one queue row');
select pg_temp.assert_true((select count(*)=1 from public.leads where source_page='/contact'), 'one saved contact');

create temp table first_claim as select * from public.claim_ontendo_leads(5);
select pg_temp.assert_true((select count(*)=1 from first_claim), 'worker claims lead');
select pg_temp.assert_true((select count(*)=0 from public.claim_ontendo_leads(5)), 'active lease prevents second claim');
update public.ontendo_lead_queue set locked_until=now()-interval '1 second';
create temp table second_claim as select * from public.claim_ontendo_leads(5);
select pg_temp.assert_true((select count(*)=1 from second_claim), 'crashed worker lease recovers');
select pg_temp.assert_true((select a.lead_id=b.lead_id and a.claim_token<>b.claim_token and b.attempts=2 from first_claim a, second_claim b), 'retry preserves lead ID and rotates lease');
update public.ontendo_lead_queue set status='sent' where claim_token=(select claim_token from first_claim);
select pg_temp.assert_true((select status='processing' from public.ontendo_lead_queue), 'stale worker cannot overwrite result');
update public.ontendo_lead_queue set status='pending', locked_until=null, next_attempt_at=now()+interval '120 seconds';
select pg_temp.assert_true((select count(*)=0 from public.claim_ontendo_leads(5)), 'Retry-After prevents early delivery');
update public.ontendo_lead_queue set next_attempt_at=now()-interval '1 second';
select pg_temp.assert_true((select count(*)=1 from public.claim_ontendo_leads(5)), 'retry becomes due');
update public.ontendo_lead_queue set status='blocked', locked_until=null;
select pg_temp.assert_true((select count(*)=0 from public.claim_ontendo_leads(5)), '400 not retried unchanged');
update public.ontendo_lead_queue set status='sent';
select pg_temp.assert_true((select count(*)=0 from public.claim_ontendo_leads(5)), 'success never retried automatically');

-- The existing coupon checks still run in the same transaction.
insert into public.coupons(code,label,coupon_type,discount_percent)
values ('ONTENDO_TEST','Test','one_time',10);
select public.submit_lead_with_ontendo('custom_package_request','Test',null,null,'/packages','new',
  '{"client_lead_id":"test-coupon","applied_coupon_codes":["ONTENDO_TEST"]}', '{"full_name":"Test"}');
select public.submit_lead_with_ontendo('custom_package_request','Test',null,null,'/packages','new',
  '{"client_lead_id":"test-coupon","applied_coupon_codes":["ONTENDO_TEST"]}', '{"full_name":"Test"}');
select pg_temp.assert_true((select usage_count=1 from public.coupons where code='ONTENDO_TEST'), 'retry does not redeem twice');
do $$
begin
  begin
    perform public.submit_lead_with_ontendo('custom_package_request','Test',null,null,'/packages','new',
      '{"client_lead_id":"other-coupon","applied_coupon_codes":["ONTENDO_TEST"]}', '{"full_name":"Test"}');
    raise exception 'should reject used coupon';
  exception when others then
    if SQLERRM <> 'coupon_already_redeemed' then raise; end if;
  end;
  begin
    -- A queue failure rolls back the lead too.
    perform public.submit_lead_with_ontendo('contact','Test',null,null,'/rollback-test','new','{}',null);
    raise exception 'should reject null body';
  exception when not_null_violation then null;
  end;
end;
$$;
select pg_temp.assert_true((select count(*)=0 from public.leads where source_page='/rollback-test'), 'queue and lead atomicity');
select pg_temp.assert_true(not has_table_privilege('anon','public.ontendo_lead_queue','SELECT'), 'queue is private');
select pg_temp.assert_true(not has_function_privilege('anon','public.claim_ontendo_leads(integer)','EXECUTE'), 'worker RPC is private');
select pg_temp.assert_true(not has_function_privilege('authenticated','public.submit_lead_with_ontendo(text,text,text,text,text,text,jsonb,jsonb)','EXECUTE'), 'submission RPC is server only');
rollback;
