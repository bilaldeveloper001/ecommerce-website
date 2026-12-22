import { Router } from "express";
import { z } from "zod";
import { db } from "../db.js";
import { HttpError } from "../errors.js";

export const ordersRouter = Router();

export const ORDER_SELECT = `
  id, number, status, email, subtotal_cents, discount_cents, shipping_cents, tax_cents, total_cents,
  shipping_address, shipping_method, created_at, paid_at,
  items:order_items(id, product_name, color, size, unit_price_cents, quantity, product:products(slug))
`;

ordersRouter.get("/by-session/:id", async (req, res) => {
  const id = z.string().regex(/^(cs_test_[A-Za-z0-9]{10,200}|demo_[a-f0-9]{48})$/).parse(req.params.id);
  const { data, error } = await db().from("orders").select(ORDER_SELECT).eq("stripe_session_id", id).maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, "Order not found.");
  res.set("Cache-Control", "no-store");
  res.json(data);
});
