-- Gift vouchers are bearer instruments. Only administrators can list them;
-- public lookups go through a rate-limited Edge Function with an exact code.
create table public.gift_vouchers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('GIFT-' || upper(replace(gen_random_uuid()::text, '-', ''))),
  kind text not null check (kind in ('credit', 'package')),
  original_cents bigint not null check (original_cents between 1 and 100000000),
  balance_cents bigint not null check (balance_cents >= 0 and balance_cents <= original_cents),
  package_id text,
  package_title text,
  location_id text,
  duration_minutes integer,
  details text not null default '' check (length(details) <= 4000),
  recipient_name text not null default '' check (length(recipient_name) <= 120),
  sender_name text not null default '' check (length(sender_name) <= 120),
  message text not null default '' check (length(message) <= 1000),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  check (kind = 'credit' or (package_id is not null and package_id in ('fresh-start', 'skill-builder', 'final-lap')
    and nullif(trim(package_title), '') is not null and location_id is not null
    and location_id in ('sidney', 'victoria', 'colwood', 'langford', 'metchosin', 'sooke', 'duncan', 'salt-spring-island')
    and duration_minutes is not null and duration_minutes in (60, 90) and length(trim(details)) > 0))
);

create table public.gift_voucher_reservations (
  order_id uuid primary key references public.orders(id),
  voucher_id uuid not null references public.gift_vouchers(id),
  amount_cents bigint not null check (amount_cents > 0),
  quoted_total_cents bigint not null check (quoted_total_cents > 0),
  items jsonb not null,
  is_prepared boolean not null default false,
  status text not null default 'held' check (status in ('held', 'redeemed', 'released')),
  created_at timestamptz not null default now(),
  redeemed_at timestamptz
);
create index on public.gift_voucher_reservations(voucher_id, status);
alter table public.gift_vouchers enable row level security;
alter table public.gift_voucher_reservations enable row level security;
create policy "Admins read gift vouchers" on public.gift_vouchers for select to authenticated
  using ((select public.is_admin_user()));
create policy "Admins read gift reservations" on public.gift_voucher_reservations for select to authenticated
  using ((select public.is_admin_user()));
revoke all on public.gift_vouchers, public.gift_voucher_reservations from anon, authenticated;
grant select on public.gift_vouchers, public.gift_voucher_reservations to authenticated;
grant all on public.gift_vouchers, public.gift_voucher_reservations to service_role;

create function public.issue_gift_voucher(p_gift jsonb) returns public.gift_vouchers
language plpgsql security definer set search_path = public as $$
declare v public.gift_vouchers;
begin
  if not public.is_admin_user() then raise exception 'admin_required'; end if;
  insert into public.gift_vouchers(kind, original_cents, balance_cents, package_id, package_title,
    location_id, duration_minutes, details, recipient_name, sender_name, message, created_by)
  values (p_gift->>'kind', (p_gift->>'amount_cents')::bigint, (p_gift->>'amount_cents')::bigint,
    p_gift->>'package_id', p_gift->>'package_title', p_gift->>'location_id',
    (p_gift->>'duration_minutes')::integer, coalesce(p_gift->>'details', ''),
    coalesce(p_gift->>'recipient_name', ''), coalesce(p_gift->>'sender_name', ''),
    coalesce(p_gift->>'message', ''), auth.uid()) returning * into v;
  return v;
end $$;

create function public.set_gift_voucher_active(p_id uuid, p_active boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin_user() then raise exception 'admin_required'; end if;
  update public.gift_vouchers set is_active = p_active where id = p_id;
end $$;

create function public.reserve_gift_voucher(p_code text, p_order_id uuid, p_total_cents bigint, p_items jsonb)
returns bigint language plpgsql security definer set search_path = public as $$
declare v public.gift_vouchers; r public.gift_voucher_reservations; o public.orders;
  available bigint; applied bigint; item jsonb;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found or o.payment_status in ('paid', 'cancelled', 'processing_payment') then
    raise exception 'gift_order_unavailable'; end if;
  select * into v from public.gift_vouchers where code = upper(trim(p_code)) for update;
  if not found then raise exception 'gift_unavailable'; end if;
  select * into r from public.gift_voucher_reservations where order_id = p_order_id;
  if found then
    if r.voucher_id <> v.id or r.status <> 'held' or r.items <> p_items or r.quoted_total_cents <> p_total_cents then
      raise exception 'gift_checkout_changed'; end if;
    return r.amount_cents;
  end if;
  if not v.is_active or p_total_cents <= 0 or o.external_order_id is not null then
    raise exception 'gift_unavailable'; end if;
  if coalesce(o.metadata->'payment_plan'->>'payment_mode', 'full') = 'installment' then
    raise exception 'gift_installment_not_supported'; end if;
  select v.balance_cents - coalesce(sum(amount_cents), 0) into available
    from public.gift_voucher_reservations where voucher_id = v.id and status = 'held';
  if available <= 0 then raise exception 'gift_balance_unavailable'; end if;
  if v.kind = 'package' then
    if exists(select 1 from public.gift_voucher_reservations where voucher_id = v.id and status = 'held') then
      raise exception 'gift_balance_unavailable'; end if;
    if jsonb_array_length(p_items) <> 1 then raise exception 'gift_package_mismatch'; end if;
    item := p_items->0;
    if item->>'itemType' is distinct from 'package' or item->>'productId' is distinct from v.package_id
      or item->>'locationId' is distinct from v.location_id or (item->>'quantity')::integer is distinct from 1
      or (item->>'lessonDurationMinutes')::integer is distinct from v.duration_minutes then
      raise exception 'gift_package_mismatch'; end if;
    -- Package entitlement covers the specified package, even if catalogue prices change.
    applied := p_total_cents;
  else
    applied := least(available, p_total_cents);
    if p_total_cents - applied between 1 and 49 then
      applied := p_total_cents - 50;
      if applied <= 0 then raise exception 'gift_remainder_too_small'; end if;
    end if;
  end if;
  insert into public.gift_voucher_reservations(order_id, voucher_id, amount_cents, quoted_total_cents, items)
    values (p_order_id, v.id, applied, p_total_cents, p_items);
  return applied;
end $$;

-- All payment completion paths (webhook, reconciliation and voucher-only confirmation)
-- share this atomic, idempotent ledger transition.
create function public.settle_order_gift_voucher() returns trigger
language plpgsql security definer set search_path = public as $$
declare r public.gift_voucher_reservations; v public.gift_vouchers;
begin
  select * into r from public.gift_voucher_reservations where order_id = new.id;
  if not found then return new; end if;
  if old.payment_status = 'paid' and (new.payment_status <> 'paid' or new.amount <> old.amount) then
    raise exception 'gift_paid_order_locked'; end if;
  if r.status = 'released' and new.payment_status <> 'cancelled' then
    raise exception 'gift_reservation_released'; end if;
  if r.status <> 'held' then return new; end if;
  select * into v from public.gift_vouchers where id = r.voucher_id for update;
  if new.payment_status = 'paid' then
    if round(new.amount * 100) <> r.quoted_total_cents - r.amount_cents then
      raise exception 'gift_payment_amount_mismatch'; end if;
    update public.gift_vouchers set balance_cents = case when kind = 'package' then 0 else balance_cents - r.amount_cents end
      where id = v.id;
    update public.gift_voucher_reservations set status = 'redeemed', redeemed_at = now() where order_id = new.id;
  elsif new.payment_status = 'cancelled' then
    update public.gift_voucher_reservations set status = 'released' where order_id = new.id;
  end if;
  return new;
end $$;
create trigger settle_order_gift_voucher before update on public.orders
  for each row execute function public.settle_order_gift_voucher();

create function public.confirm_gift_voucher_order(p_order_id uuid, p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare o public.orders; r public.gift_voucher_reservations;
begin
  select * into o from public.orders where id = p_order_id for update;
  select rsv.* into r from public.gift_voucher_reservations rsv join public.gift_vouchers v on v.id = rsv.voucher_id
    where rsv.order_id = p_order_id and v.code = upper(trim(p_code));
  if not found or not r.is_prepared or r.status = 'released' or r.amount_cents <> r.quoted_total_cents
    or o.amount <> 0 or o.external_order_id is not null then raise exception 'gift_order_unavailable'; end if;
  if o.payment_status = 'paid' then return; end if;
  update public.orders set payment_status = 'paid', purchased_at = now(),
    metadata = metadata || jsonb_build_object('payment_plan', jsonb_build_object('status', 'paid', 'payment_mode', 'full', 'remaining_balance', 0))
    where id = p_order_id;
end $$;

revoke all on function public.issue_gift_voucher(jsonb), public.set_gift_voucher_active(uuid, boolean),
  public.reserve_gift_voucher(text, uuid, bigint, jsonb), public.confirm_gift_voucher_order(uuid, text),
  public.settle_order_gift_voucher() from public, anon, authenticated;
grant execute on function public.issue_gift_voucher(jsonb), public.set_gift_voucher_active(uuid, boolean) to authenticated;
grant execute on function public.reserve_gift_voucher(text, uuid, bigint, jsonb),
  public.confirm_gift_voucher_order(uuid, text) to service_role;
