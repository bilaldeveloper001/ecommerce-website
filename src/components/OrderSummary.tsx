import type { Order } from "../../shared/types";
import { formatPrice } from "../lib";

export function OrderItems({ order }: { order: Order }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {order.items.map((i) => (
        <li key={i.id} className="flex justify-between gap-4 py-3">
          <div>
            <p className="font-medium">{i.product_name}</p>
            <p className="text-sm text-taupe">
              {i.color} · {i.size} · Qty {i.quantity}
            </p>
          </div>
          <p>{formatPrice(i.unit_price_cents * i.quantity)}</p>
        </li>
      ))}
    </ul>
  );
}

export function OrderTotals({ order }: { order: Order }) {
  return (
    <dl className="space-y-2">
      <div className="flex justify-between">
        <dt>Subtotal</dt>
        <dd>{formatPrice(order.subtotal_cents)}</dd>
      </div>
      {order.discount_cents > 0 && (
        <div className="flex justify-between">
          <dt>Discount</dt>
          <dd>−{formatPrice(order.discount_cents)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt>Shipping{order.shipping_method ? ` (${order.shipping_method})` : ""}</dt>
        <dd>{order.shipping_cents === 0 ? "Free" : formatPrice(order.shipping_cents)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>Tax</dt>
        <dd>{formatPrice(order.tax_cents)}</dd>
      </div>
      <div className="flex justify-between border-t border-line pt-3 text-lg font-medium">
        <dt>Total</dt>
        <dd>{formatPrice(order.total_cents)}</dd>
      </div>
    </dl>
  );
}
