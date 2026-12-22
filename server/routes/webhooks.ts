import express, { Router } from "express";
import type Stripe from "stripe";
import { db } from "../db.js";
import { EXPRESS_SHIPPING_CENTS } from "../pricing.js";
import { stripe } from "../stripe.js";

export const webhooksRouter = Router();

async function finalize(session: Stripe.Checkout.Session) {
  const shipping = session.shipping_cost?.amount_total ?? 0;
  const details = session.collected_information?.shipping_details ?? null;
  const intent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null;
  const { data, error } = await db().rpc("finalize_paid_order", {
    p_session_id: session.id,
    p_email: session.customer_details?.email ?? null,
    p_address: details ? { name: details.name, ...details.address } : null,
    p_shipping_method: shipping === EXPRESS_SHIPPING_CENTS ? "express" : "standard",
    p_shipping_cents: shipping,
    p_tax_cents: session.total_details?.amount_tax ?? 0,
    p_total_cents: session.amount_total ?? 0,
    p_payment_intent: intent,
  });
  if (error) throw error;
  console.log(`Webhook: session ${session.id.slice(0, 16)}… -> ${data}`);
}

async function cancel(session: Stripe.Checkout.Session) {
  const { error } = await db()
    .from("orders")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("stripe_session_id", session.id)
    .eq("status", "pending");
  if (error) throw error;
}

webhooksRouter.post("/stripe", express.raw({ type: "application/json", limit: "1mb" }), async (req, res) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers["stripe-signature"];
  if (!secret || typeof signature !== "string" || !Buffer.isBuffer(req.body)) {
    res.status(400).json({ error: "Missing signature." });
    return;
  }

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(req.body, signature, secret);
  } catch {
    res.status(400).json({ error: "Invalid signature." });
    return;
  }

  switch (event.type) {
    case "checkout.session.completed":
      if (event.data.object.payment_status === "paid") await finalize(event.data.object);
      break;
    case "checkout.session.async_payment_succeeded":
      await finalize(event.data.object);
      break;
    case "checkout.session.expired":
    case "checkout.session.async_payment_failed":
      await cancel(event.data.object);
      break;
  }
  res.json({ received: true });
});
