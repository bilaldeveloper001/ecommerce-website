create or replace function public.finalize_paid_order(
  p_session_id      text,
  p_email           text,
  p_address         jsonb,
  p_shipping_method text,
  p_shipping_cents  int,
  p_tax_cents       int,
  p_total_cents     int,
  p_payment_intent  text
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order  orders%rowtype;
  v_short  int;
begin
  select * into v_order from orders where stripe_session_id = p_session_id for update;
  if not found then
    return 'not_found';
  end if;
  if v_order.status <> 'pending' then
    return v_order.status::text;
  end if;

  perform 1 from variants
   where id in (select variant_id from order_items where order_id = v_order.id)
   order by id
   for update;

  select count(*) into v_short
    from order_items oi
    left join variants v on v.id = oi.variant_id
   where oi.order_id = v_order.id
     and (v.id is null or v.stock < oi.quantity);

  update orders set
    email                 = p_email,
    shipping_address      = p_address,
    shipping_method       = p_shipping_method,
    shipping_cents        = p_shipping_cents,
    tax_cents             = p_tax_cents,
    total_cents           = p_total_cents,
    stripe_payment_intent = p_payment_intent,
    paid_at               = now(),
    updated_at            = now(),
    status                = case when v_short > 0 then 'needs_review'::order_status else 'paid'::order_status end,
    note                  = case when v_short > 0 then 'Stock ran out during payment. Refund this order.' else note end
  where id = v_order.id;

  if v_short > 0 then
    return 'needs_review';
  end if;

  update variants v
     set stock = v.stock - oi.quantity
    from order_items oi
   where oi.order_id = v_order.id and oi.variant_id = v.id;

  if v_order.discount_code_id is not null then
    update discount_codes set times_used = times_used + 1 where id = v_order.discount_code_id;
  end if;

  return 'paid';
end $$;

revoke execute on function public.finalize_paid_order(text, text, jsonb, text, int, int, int, text) from public, anon, authenticated;
grant execute on function public.finalize_paid_order(text, text, jsonb, text, int, int, int, text) to service_role;
