import { db } from "./db.js";
import type { CartLine, CartQuote } from "../shared/types.js";

export const STANDARD_SHIPPING_CENTS = 800;
export const EXPRESS_SHIPPING_CENTS = 1800;
export const FREE_SHIPPING_MIN_CENTS = 10000;

export interface CartItemInput {
  variant_id: string;
  quantity: number;
}

interface DiscountRow {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  min_spend_cents: number;
  expires_at: string | null;
  usage_limit: number | null;
  times_used: number;
  active: boolean;
}

const dollars = (cents: number) =>
  `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0 })}`;

export function applyDiscount(
  d: DiscountRow | null,
  subtotalCents: number,
  now = new Date(),
): { cents: number } | { error: string } {
  if (!d) return { error: "We don’t recognize this code." };
  if (!d.active) return { error: "This code is no longer active." };
  if (d.expires_at && new Date(d.expires_at) <= now) {
    const date = new Date(d.expires_at).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
    });
    return { error: `This code expired on ${date}.` };
  }
  if (d.usage_limit != null && d.times_used >= d.usage_limit) {
    return { error: "This code has reached its usage limit." };
  }
  if (subtotalCents < d.min_spend_cents) {
    return { error: `This code needs a ${dollars(d.min_spend_cents)} minimum.` };
  }
  const cents =
    d.type === "percent" ? Math.round((subtotalCents * d.value) / 100) : Math.min(d.value, subtotalCents);
  return { cents };
}

export async function findDiscount(code: string): Promise<DiscountRow | null> {
  const { data, error } = await db()
    .from("discount_codes")
    .select("id, code, type, value, min_spend_cents, expires_at, usage_limit, times_used, active")
    .eq("code", code.trim().toUpperCase())
    .maybeSingle();
  if (error) throw error;
  return data as DiscountRow | null;
}

export function shippingFor(method: "standard" | "express", afterDiscountCents: number) {
  if (method === "express") return EXPRESS_SHIPPING_CENTS;
  return afterDiscountCents >= FREE_SHIPPING_MIN_CENTS ? 0 : STANDARD_SHIPPING_CENTS;
}

interface VariantRow {
  id: string;
  color: string;
  size: string;
  stock: number;
  product: {
    id: string;
    slug: string;
    name: string;
    price_cents: number;
    status: string;
    images: { color: string; url: string; alt: string; sort_order: number }[];
  };
}

export async function quoteCart(items: CartItemInput[], code?: string | null) {
  const wanted = new Map<string, number>();
  for (const it of items) wanted.set(it.variant_id, (wanted.get(it.variant_id) ?? 0) + it.quantity);

  const notices: string[] = [];
  const lines: CartLine[] = [];
  let rows: VariantRow[] = [];

  if (wanted.size > 0) {
    const { data, error } = await db()
      .from("variants")
      .select(
        "id, color, size, stock, product:products!inner(id, slug, name, price_cents, status, images:product_images(color, url, alt, sort_order))",
      )
      .in("id", [...wanted.keys()]);
    if (error) throw error;
    rows = data as unknown as VariantRow[];
  }

  for (const [variantId, requested] of wanted) {
    const v = rows.find((r) => r.id === variantId);
    if (!v || v.product.status !== "active") {
      notices.push("An item in your bag is no longer available and was removed.");
      continue;
    }
    const quantity = Math.min(requested, v.stock);
    if (v.stock === 0) notices.push(`${v.product.name} (${v.color}, ${v.size}) is sold out.`);
    else if (quantity < requested) notices.push(`Only ${v.stock} left of ${v.product.name} (${v.color}, ${v.size}).`);
    const img = v.product.images.sort((a, b) => a.sort_order - b.sort_order).find((i) => i.color === v.color);
    lines.push({
      variant_id: v.id,
      product_id: v.product.id,
      slug: v.product.slug,
      name: v.product.name,
      color: v.color,
      size: v.size,
      image: img?.url ?? null,
      alt: img?.alt ?? `${v.product.name} in ${v.color}`,
      unit_price_cents: v.product.price_cents,
      quantity,
      stock: v.stock,
      line_total_cents: v.product.price_cents * quantity,
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.line_total_cents, 0);

  let discountCents = 0;
  let discountId: string | null = null;
  let discountError: string | null = null;
  let appliedCode: string | null = null;
  if (code && code.trim()) {
    const d = await findDiscount(code);
    const r = applyDiscount(d, subtotal);
    if ("error" in r) discountError = r.error;
    else {
      discountCents = r.cents;
      discountId = d!.id;
      appliedCode = d!.code;
    }
  }

  const afterDiscount = subtotal - discountCents;
  const quote: CartQuote = {
    lines,
    subtotal_cents: subtotal,
    discount_cents: discountCents,
    discount_code: appliedCode,
    discount_error: discountError,
    shipping_cents: lines.length ? shippingFor("standard", afterDiscount) : 0,
    free_shipping_remaining_cents: Math.max(0, FREE_SHIPPING_MIN_CENTS - afterDiscount),
    total_cents: afterDiscount + (lines.length ? shippingFor("standard", afterDiscount) : 0),
    item_count: lines.reduce((s, l) => s + l.quantity, 0),
    notices: [...new Set(notices)],
  };
  return { quote, discountId };
}
