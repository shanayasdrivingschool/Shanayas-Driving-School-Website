-- No historical backfill. Enqueue only submissions accepted by submit-lead.
create table public.ontendo_lead_queue (
  lead_id uuid primary key references public.leads(id) on delete cascade,
  body jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'processing', 'sent', 'blocked')),
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  locked_until timestamptz,
  claim_token uuid,
  last_status text,
  ontendo_id text,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index ontendo_lead_queue_due_idx on public.ontendo_lead_queue(status, next_attempt_at);
alter table public.ontendo_lead_queue enable row level security;
revoke all on public.ontendo_lead_queue from public, anon, authenticated;
grant all on public.ontendo_lead_queue to service_role;
create index leads_client_submission_idx on public.leads(lead_type, source_page, (payload ->> 'client_lead_id'))
  where payload ->> 'client_lead_id' is not null;

-- This wrapper preserves the existing coupon validation and redemption transaction.
-- The lead and its retry queue row commit together, before returning success.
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

create or replace function public.claim_ontendo_leads(p_limit integer default 5)
returns setof public.ontendo_lead_queue language sql security definer set search_path = '' as $$
  with due as (
    select lead_id from public.ontendo_lead_queue
    where (status = 'pending' and next_attempt_at <= now())
       or (status = 'processing' and locked_until <= now())
    order by next_attempt_at
    for update skip locked limit greatest(1, least(p_limit, 5))
  )
  update public.ontendo_lead_queue q
  set status = 'processing', attempts = attempts + 1,
      locked_until = now() + interval '2 minutes', claim_token = gen_random_uuid()
  from due where q.lead_id = due.lead_id returning q.*;
$$;
revoke all on function public.claim_ontendo_leads(integer) from public, anon, authenticated;
grant execute on function public.claim_ontendo_leads(integer) to service_role;
