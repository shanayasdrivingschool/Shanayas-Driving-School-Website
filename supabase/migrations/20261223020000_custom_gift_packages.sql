-- Extend existing vouchers without changing issued catalogue packages or credit balances.
alter table public.gift_vouchers add column lesson_count integer
  check (lesson_count is null or lesson_count between 1 and 20);
do $$
declare constraint_name text;
begin
  select conname into strict constraint_name from pg_constraint
    where conrelid = 'public.gift_vouchers'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) like '%fresh-start%';
  execute format('alter table public.gift_vouchers drop constraint %I', constraint_name);
end $$;
alter table public.gift_vouchers add constraint gift_vouchers_package_selection_check check (
  kind = 'credit' or (
    package_id is not null and package_id in ('fresh-start', 'skill-builder', 'final-lap', 'custom-lessons')
    and nullif(trim(package_title), '') is not null
    and location_id is not null and location_id in ('sidney', 'victoria', 'colwood', 'langford', 'metchosin', 'sooke', 'duncan', 'salt-spring-island')
    and duration_minutes is not null and duration_minutes in (60, 90)
    and length(trim(details)) > 0
    and (package_id <> 'custom-lessons' or (lesson_count is not null and length(package_title) <= 160))
  )
);

create or replace function public.issue_gift_voucher(p_gift jsonb) returns public.gift_vouchers
language plpgsql security definer set search_path = public as $$
declare v public.gift_vouchers;
begin
  if not public.is_admin_user() then raise exception 'admin_required'; end if;
  insert into public.gift_vouchers(kind, original_cents, balance_cents, package_id, package_title,
    location_id, duration_minutes, lesson_count, details, recipient_name, sender_name, message, created_by)
  values (p_gift->>'kind', (p_gift->>'amount_cents')::bigint, (p_gift->>'amount_cents')::bigint,
    p_gift->>'package_id', p_gift->>'package_title', p_gift->>'location_id',
    (p_gift->>'duration_minutes')::integer, (p_gift->>'lesson_count')::integer, coalesce(p_gift->>'details', ''),
    coalesce(p_gift->>'recipient_name', ''), coalesce(p_gift->>'sender_name', ''),
    coalesce(p_gift->>'message', ''), auth.uid()) returning * into v;
  return v;
end $$;

create or replace function public.reserve_gift_voucher(p_code text, p_order_id uuid, p_total_cents bigint, p_items jsonb)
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
    if item->>'locationId' is distinct from v.location_id
      or (item->>'lessonDurationMinutes')::integer is distinct from v.duration_minutes then
      raise exception 'gift_package_mismatch'; end if;
    if v.package_id = 'custom-lessons' then
      if item->>'itemType' is distinct from 'course' or item->>'productId' is distinct from 'make-your-own-class'
        or (item->>'quantity')::integer is distinct from v.lesson_count
        or coalesce((item->>'addOnLessonCount')::integer, 0) <> 0 then
        raise exception 'gift_package_mismatch'; end if;
    elsif item->>'itemType' is distinct from 'package' or item->>'productId' is distinct from v.package_id
      or (item->>'quantity')::integer is distinct from 1 then
      raise exception 'gift_package_mismatch';
    end if;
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
