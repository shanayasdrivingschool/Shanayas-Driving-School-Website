-- Run only against the disposable callback test database created by the test harness.
\set ON_ERROR_STOP on
do $$ begin if not exists(select 1 from pg_roles where rolname='anon') then create role anon; create role authenticated; create role service_role; end if; end $$;
create function public.is_admin_user() returns boolean language sql stable as $$ select coalesce(current_setting('test.admin',true),'false')='true' $$;
create table public.leads(id uuid primary key default gen_random_uuid(),lead_type text,full_name text,email text,phone text,source_page text,status text,payload jsonb,created_at timestamptz default now());
create table public.ontendo_lead_queue(lead_id uuid primary key references public.leads(id),body jsonb);
create function public.submit_lead_record(text,text,text,text,text,text,jsonb) returns uuid language plpgsql as $$
declare v_id uuid;
begin insert into public.leads(lead_type,full_name,email,phone,source_page,status,payload) values($1,$2,$3,$4,$5,$6,$7) returning id into v_id; return v_id; end; $$;
create or replace function public.submit_lead_with_ontendo(
  p_lead_type text, p_full_name text, p_email text, p_phone text,
  p_source_page text, p_status text, p_payload jsonb, p_ontendo_body jsonb
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_client_id text := p_payload ->> 'client_lead_id';
begin
  if v_client_id ~ '^[A-Za-z0-9_-]{1,150}$' then
    -- Serializes retries, including concurrent requests, without using contact data.
    perform pg_advisory_xact_lock(hashtextextended(p_lead_type || ':' || p_source_page || ':' || v_client_id, 0));
    select l.id into v_id from public.leads l
    join public.ontendo_lead_queue q on q.lead_id = l.id
    where l.lead_type = p_lead_type and l.source_page = p_source_page
      and l.payload ->> 'client_lead_id' = v_client_id
    limit 1;
    if v_id is not null then
      return jsonb_build_object('id', v_id, 'duplicate', true);
    end if;
  end if;
  v_id := public.submit_lead_record(p_lead_type, p_full_name, p_email, p_phone, p_source_page, p_status, p_payload);
  insert into public.ontendo_lead_queue(lead_id, body) values (v_id, p_ontendo_body);
  return jsonb_build_object('id', v_id, 'duplicate', false);
end;
$$;
revoke all on function public.submit_lead_with_ontendo(text,text,text,text,text,text,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.submit_lead_with_ontendo(text,text,text,text,text,text,jsonb,jsonb) to service_role;


\ir ../migrations/20270102010000_callback_scheduler.sql
create function public.test_assert(ok boolean,msg text) returns void language plpgsql as $$ begin if ok is distinct from true then raise exception 'TEST FAILED: %',msg; end if; end; $$;
select public.test_assert((public.get_callback_availability()->>'enabled')='false','closed by default');
select public.test_assert(jsonb_array_length(public.get_callback_availability()->'slots')=0,'closed exposes no slots');
update public.callback_settings set enabled=true;
select public.test_assert(jsonb_array_length(public.get_callback_availability()->'slots')>0,'open slots exist');
select public.test_assert(not has_table_privilege('anon','public.callback_bookings','select'),'anonymous cannot read bookings');
select public.test_assert(not has_function_privilege('anon','public.book_callback_with_lead(text,text,text,text,text,text,jsonb,jsonb)','execute'),'anonymous cannot bypass edge checks');
select public.test_assert(not has_function_privilege('authenticated','public.callback_open_slots(date,date,uuid)','execute'),'private slot helper inaccessible');
select public.test_assert(not has_table_privilege('authenticated','public.callback_bookings','update'),'admin mutation must use guarded RPC');
set role anon;
select public.test_assert((public.get_callback_availability()->>'timezone')='America/Vancouver','anonymous availability works');
reset role;
do $$
declare s record; saved jsonb; repeated jsonb; b public.callback_bookings; before_count integer; next_start timestamptz;
begin
 select * into s from public.callback_open_slots(current_date,current_date+30) limit 1;
 saved:=public.book_callback_with_lead('student_assessment','Test Customer','callback-test@example.invalid','2505550100','/book-callback','new',jsonb_build_object('client_lead_id','callback-test-one','callback_start',s.starts_at),'{}');
 perform public.test_assert(saved->'callback'->>'status'='scheduled','booking confirmed');
 perform public.test_assert(not exists(select 1 from public.callback_open_slots(current_date,current_date+30) a where a.starts_at=s.starts_at),'booked slot hidden');
 repeated:=public.book_callback_with_lead('student_assessment','Test Customer','callback-test@example.invalid','2505550100','/book-callback','new',jsonb_build_object('client_lead_id','callback-test-one','callback_start',s.starts_at),'{}');
 perform public.test_assert(saved->>'id'=repeated->>'id' and repeated->>'duplicate'='true','retry idempotent');
 select count(*) into before_count from public.leads;
 begin
  perform public.book_callback_with_lead('student_assessment','Test Conflict','callback-test@example.invalid','2505550100','/book-callback','new',jsonb_build_object('client_lead_id','callback-test-conflict','callback_start',s.starts_at),'{}');
  raise exception 'conflict should fail';
 exception when raise_exception then if sqlerrm<>'callback_slot_unavailable' then raise; end if; end;
 perform public.test_assert((select count(*) from public.leads)=before_count,'conflict rolls back lead');
 perform public.test_assert((select count(*) from public.ontendo_lead_queue)=before_count,'conflict rolls back outbound queue');
 begin
  perform public.book_callback_with_lead('student_assessment','Test Offgrid','callback-test@example.invalid','2505550100','/book-callback','new',jsonb_build_object('client_lead_id','callback-test-offgrid','callback_start',s.starts_at+interval '1 minute'),'{}');
  raise exception 'offgrid should fail';
 exception when raise_exception then if sqlerrm<>'callback_slot_unavailable' then raise; end if; end;
 begin
  perform public.book_callback_with_lead('student_assessment','Test Past','callback-test@example.invalid','2505550100','/book-callback','new',jsonb_build_object('client_lead_id','callback-test-past','callback_start',now()-interval '1 day'),'{}');
  raise exception 'past should fail';
 exception when raise_exception then if sqlerrm<>'callback_slot_unavailable' then raise; end if; end;
 select * into b from public.callback_bookings where id=(saved->'callback'->>'id')::uuid;
 begin perform public.update_callback_booking(b.id,b.revision,'cancelled','',null);raise exception 'nonadmin should fail';
 exception when raise_exception then if sqlerrm<>'admin_required' then raise; end if;end;
 perform set_config('test.admin','true',true);
 select starts_at into next_start from public.callback_open_slots(current_date,current_date+30) limit 1;
 b:=public.update_callback_booking(b.id,b.revision,'scheduled','Test note',next_start);
 perform public.test_assert(b.starts_at=next_start and b.revision=2,'reschedule and revision');
 begin perform public.update_callback_booking(b.id,1,'cancelled','',null);raise exception 'stale edit should fail';
 exception when raise_exception then if sqlerrm<>'callback_changed_reload' then raise; end if;end;
 b:=public.update_callback_booking(b.id,b.revision,'cancelled','Customer cancelled',null);
 perform public.test_assert(exists(select 1 from public.callback_open_slots(current_date,current_date+30) a where a.starts_at=b.starts_at),'cancellation releases slot');
 insert into public.callback_closed_dates(day) values((next_start at time zone 'America/Vancouver')::date);
 perform public.test_assert(not exists(select 1 from public.callback_open_slots(current_date,current_date+30) a where (a.starts_at at time zone 'America/Vancouver')::date=(next_start at time zone 'America/Vancouver')::date),'closed date excluded');
end $$;
-- Local wall-clock conversion stays 9 AM across the two DST transitions.
select public.test_assert(('2025-03-09 09:00'::timestamp at time zone 'America/Vancouver')='2025-03-09 16:00Z'::timestamptz,'spring DST');
select public.test_assert(('2025-11-02 09:00'::timestamp at time zone 'America/Vancouver')='2025-11-02 17:00Z'::timestamptz,'autumn DST');
set role authenticated;
select public.test_assert((select count(*)=0 from public.callback_bookings),'ordinary authenticated user sees no bookings');
select public.test_assert((select count(*)=0 from public.callback_settings),'ordinary authenticated user sees no settings');
reset role;
select 'callback SQL checks passed' result;
