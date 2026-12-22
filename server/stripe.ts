import Stripe from "stripe";
import { HttpError } from "./errors.js";

let client: Stripe | null = null;

export function stripe(): Stripe {
  if (client) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new HttpError(503, "Checkout is not configured yet.");
  if (!/^(sk|rk)_test_/.test(key)) {
    throw new HttpError(503, "Checkout is disabled: this demo only runs with a Stripe test-mode key.");
  }
  client = new Stripe(key);
  return client;
}

export function appUrl(): string {
  const url = process.env.APP_URL;
  if (!url) throw new HttpError(503, "APP_URL is not configured.");
  return url.replace(/\/+$/, "");
}

export function paymentMode(): "stripe" | "demo" {
  return process.env.STRIPE_SECRET_KEY ? "stripe" : "demo";
}
