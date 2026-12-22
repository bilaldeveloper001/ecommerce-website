import { Router } from "express";
import { z } from "zod";
import { quoteCart } from "../pricing.js";

export const cartRouter = Router();

export const CartItems = z
  .array(z.object({ variant_id: z.uuid(), quantity: z.number().int().min(1).max(99) }))
  .max(50);

const QuoteBody = z.object({
  items: CartItems,
  code: z.string().trim().max(40).nullish(),
});

cartRouter.post("/quote", async (req, res) => {
  const body = QuoteBody.parse(req.body);
  const { quote } = await quoteCart(body.items, body.code);
  res.json(quote);
});
