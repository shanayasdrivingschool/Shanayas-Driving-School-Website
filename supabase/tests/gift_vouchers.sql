-- Run against a disposable database after the gift voucher migration, as an owner.
-- Every test runs in a transaction and leaves no vouchers or orders behind.
begin;
do $$
declare
  v uuid; code text; a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid();
  d uuid := gen_random_uuid(); pkg uuid; pkgcode text; p1 uuid := gen_random_uuid(); p2 uuid := gen_random_uuid();
  items jsonb := '[{"itemType":"course","productId":"make-your-own-class","locationId":"langford","quantity":1}]';
  pi jsonb := '[{"itemType":"package","productId":"fresh-start","locationId":"langford","quantity":1,"lessonDurationMinutes":90}]';
  n bigint;
  minimum_order uuid := gen_random_uuid(); minimum_code text;
begin
  insert into gift_vouchers(kind, original_cents, balance_cents) values ('credit', 10000, 10000) returning id, gift_vouchers.code into v, code;
  insert into orders(id, amount, payment_status, package_name) values
    (a, 0, 'pending_payment', 'Gift test'), (b, 0, 'pending_payment', 'Gift test'),
    (c, 0, 'pending_payment', 'Gift test'), (d, 0, 'pending_payment', 'Gift test'),
    (p1, 0, 'pending_payment', 'Gift test'), (p2, 0, 'pending_payment', 'Gift test');
  n := reserve_gift_voucher(code, a, 6000, items);
  assert n = 6000, 'first reservation';
  assert (select balance_cents = 10000 from gift_vouchers where id = v), 'lookup/reserving must not spend funds';
  assert reserve_gift_voucher(code, a, 6000, items) = 6000, 'reservation retry must be idempotent';
  begin
    perform confirm_gift_voucher_order(a, code);
    raise exception 'TEST: unprepared confirmation accepted';
  exception when others then if sqlerrm <> 'gift_order_unavailable' then raise; end if; end;
  begin
    perform reserve_gift_voucher(code, a, 7000, items);
    raise exception 'TEST: changed quote accepted';
  exception when others then if sqlerrm <> 'gift_checkout_changed' then raise; end if; end;
  assert reserve_gift_voucher(code, b, 6000, items) = 4000, 'second reservation capped to available balance';
  begin
    perform reserve_gift_voucher(code, c, 1000, items);
    raise exception 'TEST: overspend accepted';
  exception when others then if sqlerrm <> 'gift_balance_unavailable' then raise; end if; end;
  begin
    update orders set amount = 1, payment_status = 'paid' where id = a;
    raise exception 'TEST: wrong payment amount accepted';
  exception when others then if sqlerrm <> 'gift_payment_amount_mismatch' then raise; end if; end;
  update gift_voucher_reservations set is_prepared = true where order_id = a;
  perform confirm_gift_voucher_order(a, code);
  perform confirm_gift_voucher_order(a, code);
  assert (select balance_cents = 4000 from gift_vouchers where id = v), 'redeem exactly once';
  begin
    update orders set payment_status = 'pending_payment' where id = a;
    raise exception 'TEST: paid order downgrade accepted';
  exception when others then if sqlerrm <> 'gift_paid_order_locked' then raise; end if; end;
  update orders set payment_status = 'cancelled' where id = b;
  assert (select status = 'released' from gift_voucher_reservations where order_id = b), 'cancel must release credit';
  assert reserve_gift_voucher(code, c, 3000, items) = 3000, 'released credit reusable';
  update orders set amount = 0, payment_status = 'paid' where id = c;
  assert (select balance_cents = 1000 from gift_vouchers where id = v), 'unused balance persists';
  insert into gift_vouchers(kind, original_cents, balance_cents) values ('credit', 10000, 10000)
    returning gift_vouchers.code into minimum_code;
  insert into orders(id, amount, payment_status, package_name) values (minimum_order, 0.50, 'pending_payment', 'Minimum card test');
  assert reserve_gift_voucher(minimum_code, minimum_order, 10018, items) = 9968, 'preserves CAD minimum card charge';
  update orders set payment_status = 'paid' where id = minimum_order;
  assert (select balance_cents = 32 from gift_vouchers where gift_vouchers.code = minimum_code), 'small unused credit persists';
  update gift_vouchers set is_active = false where id = v;
  begin
    perform reserve_gift_voucher(code, d, 1000, items);
    raise exception 'TEST: inactive gift accepted';
  exception when others then if sqlerrm <> 'gift_unavailable' then raise; end if; end;
  insert into gift_vouchers(kind, original_cents, balance_cents, package_id, package_title, location_id, duration_minutes, details)
    values ('package', 300000, 300000, 'fresh-start', 'Fresh Start', 'langford', 90, 'Test inclusions') returning id, gift_vouchers.code into pkg, pkgcode;
  begin
    perform reserve_gift_voucher(pkgcode, p1, 200000, items);
    raise exception 'TEST: wrong package accepted';
  exception when others then if sqlerrm <> 'gift_package_mismatch' then raise; end if; end;
  assert reserve_gift_voucher(pkgcode, p1, 200000, pi) = 200000, 'covers the exact package at current total';
  begin
    perform reserve_gift_voucher(pkgcode, p2, 200000, pi);
    raise exception 'TEST: package reserved twice';
  exception when others then if sqlerrm <> 'gift_balance_unavailable' then raise; end if; end;
  update gift_voucher_reservations set is_prepared = true where order_id = p1;
  perform confirm_gift_voucher_order(p1, pkgcode);
  assert (select balance_cents = 0 from gift_vouchers where id = pkg), 'one package entitlement fully consumed';
  assert not has_table_privilege('anon', 'gift_vouchers', 'SELECT'), 'anonymous voucher enumeration forbidden';
  assert not has_function_privilege('anon', 'reserve_gift_voucher(text,uuid,bigint,jsonb)', 'EXECUTE'), 'anonymous reservation RPC forbidden';
  assert not has_function_privilege('authenticated', 'confirm_gift_voucher_order(uuid,text)', 'EXECUTE'), 'client confirmation RPC forbidden';
  assert not has_table_privilege('authenticated', 'gift_vouchers', 'UPDATE'), 'clients cannot edit balances';
  raise notice 'Gift ledger tests passed: partial credit, retained balance, idempotency, release, inactive gifts, package matching, replay protection and grants.';
end $$;
rollback;
