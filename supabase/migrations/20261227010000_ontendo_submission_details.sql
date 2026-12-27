-- Take the original timestamp from the committed submission, never the browser
-- or the import/delivery time. Persist it once so all retries are identical.
create function public.stamp_ontendo_submission() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.body is null then return new; end if;
  new.body := new.body || jsonb_build_object(
    'submitted_at', (select to_char(l.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') from public.leads l where l.id = new.lead_id),
    'answers', coalesce(new.body->'answers', '[]'::jsonb)
  );
  return new;
end;
$$;
revoke all on function public.stamp_ontendo_submission() from public, anon, authenticated;
create trigger stamp_ontendo_submission before insert on public.ontendo_lead_queue
for each row execute function public.stamp_ontendo_submission();

-- One leased batch at a time across cron/manual invocations. A key-wide cooldown
-- prevents other jobs bypassing an Ontendo Retry-After response.
create table public.ontendo_delivery_control (
  singleton boolean primary key default true check (singleton),
  next_run_at timestamptz not null default now(),
  claim_token uuid
);
insert into public.ontendo_delivery_control(singleton) values (true);
alter table public.ontendo_delivery_control enable row level security;
revoke all on public.ontendo_delivery_control from public, anon, authenticated;
grant all on public.ontendo_delivery_control to service_role;

create or replace function public.claim_ontendo_leads(p_limit integer default 5)
returns setof public.ontendo_lead_queue language plpgsql security definer set search_path = '' as $$
declare v_token uuid := gen_random_uuid(); v_next timestamptz;
begin
  select next_run_at into v_next from public.ontendo_delivery_control where singleton for update;
  if v_next > now() then return; end if;
  update public.ontendo_delivery_control set next_run_at=now()+interval '2 minutes', claim_token=v_token where singleton;
  return query
    with due as (
      select lead_id from public.ontendo_lead_queue
      where (status='pending' and next_attempt_at<=now()) or (status='processing' and locked_until<=now())
      order by next_attempt_at for update skip locked limit greatest(1,least(p_limit,5))
    )
    update public.ontendo_lead_queue q set status='processing', attempts=attempts+1,
      locked_until=now()+interval '2 minutes', claim_token=v_token
    from due where q.lead_id=due.lead_id returning q.*;
  if not found then
    update public.ontendo_delivery_control set next_run_at=now(), claim_token=null where singleton;
  end if;
end;
$$;

create function public.finish_ontendo_batch(p_claim_token uuid, p_retry_at timestamptz default null)
returns void language sql security definer set search_path = '' as $$
  update public.ontendo_delivery_control
  set next_run_at=greatest(now()+interval '1 second',coalesce(p_retry_at,now())), claim_token=null
  where singleton and claim_token=p_claim_token;
$$;
revoke all on function public.finish_ontendo_batch(uuid,timestamptz) from public, anon, authenticated;
grant execute on function public.finish_ontendo_batch(uuid,timestamptz) to service_role;
