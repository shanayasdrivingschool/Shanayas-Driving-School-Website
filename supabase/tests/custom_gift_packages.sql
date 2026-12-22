-- Synthetic rows only; always roll back. Apply both gift migrations first.
begin;
do $$
declare v uuid; code text; o uuid := gen_random_uuid(); bad jsonb; n integer;
  items jsonb := '[{"itemType":"course","productId":"make-your-own-class","locationId":"langford","quantity":3,"lessonDurationMinutes":60}]';
begin
  foreach n in array array[0,21,null] loop
    begin
      insert into gift_vouchers(kind,original_cents,balance_cents,package_id,package_title,location_id,duration_minutes,lesson_count,details)
        values ('package',28035,28035,'custom-lessons','Synthetic bundle','langford',60,n,'Three lessons');
      raise exception 'TEST: invalid lesson count accepted';
    exception when check_violation then null; end;
  end loop;
  insert into gift_vouchers(kind,original_cents,balance_cents,package_id,package_title,location_id,duration_minutes,lesson_count,details)
    values ('package',28035,28035,'custom-lessons','Synthetic bundle','langford',60,3,'Three lessons') returning id,gift_vouchers.code into v,code;
  insert into orders(id,amount,payment_status,package_name) values(o,0,'pending_payment','Synthetic custom gift');
  for bad in select jsonb_build_array(items->0 || delta) from jsonb_array_elements('[{"quantity":2},{"quantity":4},{"lessonDurationMinutes":90},{"locationId":"victoria"},{"productId":"parking-course"},{"addOnLessonCount":1}]') as delta loop
    begin
      perform reserve_gift_voucher(code,o,28035,bad);
      raise exception 'TEST: mismatching lessons accepted';
    exception when others then if sqlerrm <> 'gift_package_mismatch' then raise; end if; end;
  end loop;
  assert reserve_gift_voucher(code,o,28035,items)=28035, 'exact lesson selection covered';
  assert reserve_gift_voucher(code,o,28035,items)=28035, 'retry idempotent';
  update gift_voucher_reservations set is_prepared=true where order_id=o;
  perform confirm_gift_voucher_order(o,code);
  perform confirm_gift_voucher_order(o,code);
  assert (select balance_cents=0 and lesson_count=3 from gift_vouchers where id=v), 'one bundle redeemed once and details preserved';
end $$;
rollback;
