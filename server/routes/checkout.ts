import { randomBytes } from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { db } from "../db.js";
import { HttpError } from "../errors.js";
import { EXPRESS_SHIPPING_CENTS, quoteCart, shippingFor } from "../pricing.js";
import { appUrl, paymentMode, stripe } from "../stripe.js";
import { CartItems } from "./cart.js";

export const checkoutRouter = Router();

const CheckoutBody = z.object({
  items: CartItems.min(1),
  code: z.string().trim().max(40).nullish(),
});

checkoutRouter.post("/", async (req, res) => {
  const body = CheckoutBody.parse(req.body);
  const demo = paymentMode() === "demo";
  const s = demo ? null : stripe();
  const base = demo ? "" : appUrl();

  const { quote, discountId } = await quoteCart(body.items, body.code);
  const requested = new Map<string, number>();
  for (const it of body.items) requested.set(it.variant_id, (requested.get(it.variant_id) ?? 0) + it.quantity);
  const changed =
    quote.lines.length !== requested.size ||
    quote.lines.some((l) => l.quantity === 0 || l.quantity !== requested.get(l.variant_id));
  if (changed) throw new HttpError(409, "Some items in your cart changed. Please review your cart and try again.");
  if (body.code && quote.discount_error) throw new HttpError(400, quote.discount_error);

  const afterDiscount = quote.subtotal_cents - quote.discount_cents;
  const standard = shippingFor("standard", afterDiscount);
  const userId: string | null = res.locals.userId ?? null;

  const { data: order, error } = await db()
    .from("orders")
    .insert({
      user_id: userId,
      status: "pending",
      subtotal_cents: quote.subtotal_cents,
      discount_cents: quote.discount_cents,
      discount_code_id: discountId,
      shipping_cents: standard,
      tax_cents: 0,
      total_cents: afterDiscount + standard,
    })
    .select("id, number")
    .single();
  if (error) throw error;

  const { error: itemsError } = await db()
    .from("order_items")
    .insert(
      quote.lines.map((l) => ({
        order_id: order.id,
        variant_id: l.variant_id,
        product_id: l.product_id,
        product_name: l.name,
        color: l.color,
        size: l.size,
        unit_price_cents: l.unit_price_cents,
        quantity: l.quantity,
      })),
    );
  if (itemsError) throw itemsError;

  if (!s) {
    const sessionId = `demo_${randomBytes(24).toString("hex")}`;
    const { error: updateError } = await db().from("orders").update({ stripe_session_id: sessionId }).eq("id", order.id);
    if (updateError) throw updateError;
    res.json({ url: `/checkout/demo?session=${sessionId}` });
    return;
  }

  try {
    const coupon =
      quote.discount_cents > 0
        ? await s.coupons.create({
            amount_off: quote.discount_cents,
            currency: "usd",
            duration: "once",
            max_redemptions: 1,
            name: quote.discount_code ?? "Discount",
          })
        : null;

    const session = await s.checkout.sessions.create({
      mode: "payment",
      client_reference_id: order.id,
      metadata: { order_id: order.id, order_number: order.number },
      line_items: quote.lines.map((l) => ({
        quantity: l.quantity,
        price_data: {
          currency: "usd",
          unit_amount: l.unit_price_cents,
          product_data: { name: l.name, description: `${l.color}, size ${l.size}` },
        },
      })),
      discounts: coupon ? [{ coupon: coupon.id }] : undefined,
      shipping_address_collection: { allowed_countries: ["US"] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: standard === 0 ? "Standard (free over $100)" : "Standard",
            fixed_amount: { amount: standard, currency: "usd" },
            delivery_estimate: { minimum: { unit: "business_day", value: 5 }, maximum: { unit: "business_day", value: 7 } },
            metadata: { method: "standard" },
          },
        },
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: "Express",
            fixed_amount: { amount: EXPRESS_SHIPPING_CENTS, currency: "usd" },
            delivery_estimate: { minimum: { unit: "business_day", value: 2 }, maximum: { unit: "business_day", value: 2 } },
            metadata: { method: "express" },
          },
        },
      ],
      success_url: `${base}/order/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/cart?checkout=cancelled`,
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    });

    const { error: updateError } = await db().from("orders").update({ stripe_session_id: session.id }).eq("id", order.id);
    if (updateError) throw updateError;

    res.json({ url: session.url });
  } catch (e) {
    await db().from("orders").update({ status: "cancelled", note: "Checkout session could not be created." }).eq("id", order.id);
    throw e;
  }
});
