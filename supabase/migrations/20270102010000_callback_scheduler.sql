begin;
create table public.callback_settings (
  id boolean primary key default true check (id),
  enabled boolean not null default false,
  timezone text not null default 'America/Vancouver' check (timezone = 'America/Vancouver'),
  weekdays integer[] not null default '{0,1,2,3,4,5,6}' check (cardinality(weekdays) between 1 and 7 and weekdays <@ array[0,1,2,3,4,5,6]),
  start_hour integer not null default 9 check (start_hour between 5 and 22),
  end_hour integer not null default 21 check (end_hour between 6 and 23 and end_hour > start_hour),
  duration_minutes integer not null default 15 check (duration_minutes in (15,30,60)),
  notice_minutes integer not null default 120 check (notice_minutes between 30 and 10080),
  horizon_days integer not null default 30 check (horizon_days between 1 and 60)
);
insert into public.callback_settings(id) values(true);
create table public.callback_closed_dates (
  day date primary key,
  reason text not null default '' check (length(reason)<=300)
);
create table public.callback_bookings (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null unique references public.leads(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled','completed','cancelled','no_show')),
  notes text not null default '' check(length(notes)<=2000),
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at and ends_at <= starts_at + interval '60 minutes'),
  exclude using gist (tstzrange(starts_at,ends_at,'[)') with &&) where (status='scheduled')
);
create index callback_bookings_agenda on public.callback_bookings(starts_at,status);
alter table public.callback_settings enable row level security;
alter table public.callback_closed_dates enable row level security;
alter table public.callback_bookings enable row level security;
revoke all on public.callback_settings,public.callback_closed_dates,public.callback_bookings from public,anon,authenticated;
grant select,update on public.callback_settings to authenticated;
grant select,insert,delete on public.callback_closed_dates to authenticated;
grant select on public.callback_bookings to authenticated;
grant all on public.callback_settings,public.callback_closed_dates,public.callback_bookings to service_role;
create policy callback_settings_admin on public.callback_settings for all to authenticated using ((select public.is_admin_user())) with check ((select public.is_admin_user()));
create policy callback_closed_admin on public.callback_closed_dates for all to authenticated using ((select public.is_admin_user())) with check ((select public.is_admin_user()));
create policy callback_bookings_admin on public.callback_bookings for select to authenticated using ((select public.is_admin_user()));

-- Victoria is permanently UTC-7 from March 2026. Explicit offset avoids stale
-- host tzdata shifting winter appointments. Public zone remains America/Vancouver.
-- Source: https://news.gov.bc.ca/releases/2026AG0013-000209
-- Only free instants are exposed publicly. No lead/contact/booking IDs or reasons.
create function public.callback_open_slots(p_from date,p_to date,p_except uuid default null)
returns table(starts_at timestamptz,ends_at timestamptz)
language sql stable security definer set search_path='' as $$
  with config as (select * from public.callback_settings where id and enabled),
  days as (
    select d::date as day,c.* from config c cross join lateral generate_series(
      greatest(p_from,(now() at time zone 'Etc/GMT+7')::date)::timestamp,
      least(p_to,(now() at time zone 'Etc/GMT+7')::date+c.horizon_days)::timestamp,interval '1 day') d
    where extract(dow from d)::integer=any(c.weekdays)
      and not exists(select 1 from public.callback_closed_dates b where b.day=d::date)
  ), slots as (
    select (d.day+t*interval '1 minute') at time zone 'Etc/GMT+7' starts_at,
      (d.day+(t+d.duration_minutes)*interval '1 minute') at time zone 'Etc/GMT+7' ends_at,d.notice_minutes
    from days d cross join lateral generate_series(d.start_hour*60,d.end_hour*60-d.duration_minutes,d.duration_minutes) t
  )
  select s.starts_at,s.ends_at from slots s
  where s.starts_at>=now()+s.notice_minutes*interval '1 minute'
    and not exists(select 1 from public.callback_bookings b where b.status='scheduled'
      and (p_except is null or b.id<>p_except)
      and tstzrange(b.starts_at,b.ends_at,'[)') && tstzrange(s.starts_at,s.ends_at,'[)'))
  order by s.starts_at;
$$;
revoke all on function public.callback_open_slots(date,date,uuid) from public,anon,authenticated;

create function public.get_callback_availability()
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('enabled',c.enabled,'timezone',c.timezone,'durationMinutes',c.duration_minutes,
    'today',(now() at time zone 'Etc/GMT+7')::date,'lastDate',(now() at time zone 'Etc/GMT+7')::date+c.horizon_days,
    'slots',coalesce((select jsonb_agg(jsonb_build_object('startsAt',s.starts_at,'endsAt',s.ends_at) order by s.starts_at)
      from public.callback_open_slots((now() at time zone 'Etc/GMT+7')::date,(now() at time zone 'Etc/GMT+7')::date+c.horizon_days) s),'[]'::jsonb))
  from public.callback_settings c where id;
$$;
revoke all on function public.get_callback_availability() from public;
grant execute on function public.get_callback_availability() to anon,authenticated,service_role;

-- Called only after the existing edge endpoint's rate limit and CAPTCHA checks.
-- The lead, CRM queue and reservation commit together or all roll back.
create function public.book_callback_with_lead(
  p_lead_type text,p_full_name text,p_email text,p_phone text,p_source_page text,p_status text,p_payload jsonb,p_ontendo_body jsonb
) returns jsonb language plpgsql security definer set search_path='' as $$
declare v_saved jsonb; v_existing public.callback_bookings; v_start timestamptz; v_end timestamptz; v_id uuid; v_day date;
begin
  if p_lead_type<>'student_assessment' or length(trim(coalesce(p_full_name,'')))<1
    or coalesce(p_email,'') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or length(regexp_replace(coalesce(p_phone,''),'[^0-9]','','g')) not between 10 and 15
    or coalesce(p_payload->>'client_lead_id','') !~ '^[A-Za-z0-9_-]{1,150}$' then
    raise exception 'invalid_callback_details';
  end if;
  perform 1 from public.callback_settings where id for update;
  -- Existing service owns idempotency and side effects; a failed slot validation
  -- raises in this same transaction, leaving no orphan lead or outbound CRM job.
  v_saved:=public.submit_lead_with_ontendo(p_lead_type,p_full_name,p_email,p_phone,p_source_page,p_status,p_payload,p_ontendo_body);
  select * into v_existing from public.callback_bookings where lead_id=(v_saved->>'id')::uuid;
  if found then
    return v_saved||jsonb_build_object('callback',jsonb_build_object('id',v_existing.id,'startsAt',v_existing.starts_at,'endsAt',v_existing.ends_at,'status',v_existing.status));
  end if;
  if (v_saved->>'duplicate')::boolean then raise exception 'callback_request_already_used'; end if;
  begin v_start:=(p_payload->>'callback_start')::timestamptz;
  exception when others then raise exception 'invalid_callback_details'; end;
  v_day:=(v_start at time zone 'Etc/GMT+7')::date;
  select s.ends_at into v_end from public.callback_open_slots(v_day,v_day) s where s.starts_at=v_start;
  if v_end is null then raise exception 'callback_slot_unavailable'; end if;
  insert into public.callback_bookings(lead_id,starts_at,ends_at) values((v_saved->>'id')::uuid,v_start,v_end) returning id into v_id;
  return v_saved||jsonb_build_object('callback',jsonb_build_object('id',v_id,'startsAt',v_start,'endsAt',v_end,'status','scheduled'));
end;
$$;
revoke all on function public.book_callback_with_lead(text,text,text,text,text,text,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.book_callback_with_lead(text,text,text,text,text,text,jsonb,jsonb) to service_role;

-- Optimistic revisions prevent one administrator silently overwriting another.
create function public.update_callback_booking(p_id uuid,p_revision integer,p_status text,p_notes text,p_start timestamptz default null)
returns public.callback_bookings language plpgsql security definer set search_path='' as $$
declare b public.callback_bookings; v_end timestamptz; v_day date;
begin
  if not public.is_admin_user() then raise exception 'admin_required'; end if;
  perform 1 from public.callback_settings where id for update;
  select * into b from public.callback_bookings where id=p_id for update;
  if not found then raise exception 'callback_not_found'; end if;
  if b.revision<>p_revision then raise exception 'callback_changed_reload'; end if;
  if p_status not in ('scheduled','completed','cancelled','no_show') or p_status is null then raise exception 'invalid_callback_status'; end if;
  if p_start is not null and p_start is distinct from b.starts_at then
    if p_status<>'scheduled' then raise exception 'callback_reschedule_requires_scheduled'; end if;
    v_day:=(p_start at time zone 'Etc/GMT+7')::date;
    select s.ends_at into v_end from public.callback_open_slots(v_day,v_day,b.id) s where s.starts_at=p_start;
    if v_end is null then raise exception 'callback_slot_unavailable'; end if;
    b.starts_at:=p_start;b.ends_at:=v_end;
  elsif p_status='scheduled' and b.status<>'scheduled' then
    raise exception 'callback_choose_new_time';
  end if;
  update public.callback_bookings set starts_at=b.starts_at,ends_at=b.ends_at,status=p_status,
    notes=coalesce(p_notes,''),revision=revision+1,updated_at=now() where id=p_id returning * into b;
  return b;
end;
$$;
revoke all on function public.update_callback_booking(uuid,integer,text,text,timestamptz) from public,anon;
grant execute on function public.update_callback_booking(uuid,integer,text,text,timestamptz) to authenticated;
notify pgrst,'reload schema';
commit;
