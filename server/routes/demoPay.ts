import { Router } from "express";
import { z } from "zod";
import { db } from "../db.js";
import { HttpError } from "../errors.js";
import { shippingFor } from "../pricing.js";
import { paymentMode } from "../stripe.js";
import { US_STATES } from "../../shared/usStates.js";
import { ORDER_SELECT } from "./orders.js";

export const demoPayRouter = Router();

const SESSION_MINUTES = 30;
const SessionId = z.string().regex(/^demo_[a-f0-9]{48}$/);

const PayBody = z.object({
  email: z.email().max(200),
  name: z.string().trim().min(1).max(100),
  line1: z.string().trim().min(1).max(200),
  line2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(1).max(100),
  state: z.enum(US_STATES),
  postal_code: z.string().trim().regex(/^\d{5}(-\d{4})?$/),
  shipping_method: z.enum(["standard", "express"]),
});

demoPayRouter.use((_req, _res, next) => {
  if (paymentMode() !== "demo") throw new HttpError(404, "Not found.");
  next();
});

async function loadOrder(sessionId: string) {
  const { data, error } = await db().from("orders").select(ORDER_SELECT).eq("stripe_session_id", sessionId).maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, "This checkout link is not valid.");
  const expired = Date.now() - new Date(data.created_at).getTime() > SESSION_MINUTES * 60_000;
  if (data.status === "pending" && expired) {
    await db().from("orders").update({ status: "cancelled", updated_at: new Date().toISOString() }).eq("id", data.id).eq("status", "pending");
    data.status = "cancelled";
  }
  return data;
}

demoPayRouter.get("/:session", async (req, res) => {
  const order = await loadOrder(SessionId.parse(req.params.session));
  const afterDiscount = order.subtotal_cents - order.discount_cents;
  res.set("Cache-Control", "no-store");
  res.json({
    order,
    shipping_options: {
      standard: shippingFor("standard", afterDiscount),
      express: shippingFor("express", afterDiscount),
    },
  });
});

demoPayRouter.post("/:session/pay", async (req, res) => {
  const sessionId = SessionId.parse(req.params.session);
  const body = PayBody.parse(req.body);
  const order = await loadOrder(sessionId);
  if (order.status === "cancelled") throw new HttpError(410, "This checkout has expired. Please return to your cart.");

  const afterDiscount = order.subtotal_cents - order.discount_cents;
  const shipping = shippingFor(body.shipping_method, afterDiscount);
  const { data, error } = await db().rpc("finalize_paid_order", {
    p_session_id: sessionId,
    p_email: body.email,
    p_address: {
      name: body.name,
      line1: body.line1,
      line2: body.line2 || null,
      city: body.city,
      state: body.state,
      postal_code: body.postal_code,
      country: "US",
    },
    p_shipping_method: body.shipping_method,
    p_shipping_cents: shipping,
    p_tax_cents: 0,
    p_total_cents: afterDiscount + shipping,
    p_payment_intent: "demo",
  });
  if (error) throw error;
  res.json({ result: data });
});

demoPayRouter.post("/:session/cancel", async (req, res) => {
  const sessionId = SessionId.parse(req.params.session);
  const { error } = await db()
    .from("orders")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("stripe_session_id", sessionId)
    .eq("status", "pending");
  if (error) throw error;
  res.json({ ok: true });
});
