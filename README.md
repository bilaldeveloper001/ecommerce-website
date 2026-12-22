# Plainfold

Demo store for premium basics. React + Vite + TypeScript + Tailwind, Express API, Supabase, Stripe test mode. See `Plainfold PRD.md`.

## Setup

1. Create a Supabase project. In the SQL editor, run `supabase/schema.sql`, then `supabase/002_checkout.sql`.
2. Copy `.env.example` to `.env` and fill in the values (Supabase → Project Settings → API Keys).
3. `npm install`
4. `npm run seed` loads the 30 products, their variants and the discount codes. Running it again resets stock.
5. `npm run dev` starts the web app on http://localhost:5173 and the API on :3001.

Product photos go in `public/images/products/{slug}-{color}.webp` (4:5, 1,200 px wide). Until a photo is added, a placeholder is shown.

## Deploy (Vercel)

One project. The React build is served from `dist/`. The Express app is exported from `api/index.ts`, and `vercel.json` routes `/api/*` to it. Add the server environment variables in the Vercel project settings. Never prefix a secret with `VITE_`.

## Payments

- **Demo payment mode (default):** when `STRIPE_SECRET_KEY` is empty, checkout opens the store's own
  demo payment page (`/checkout/demo`). It accepts only the test card 4242 4242 4242 4242
  (4000 0000 0000 0002 shows a decline). Card details are checked in the browser and never sent to
  the server. The server works out shipping and totals and marks the order paid with the same
  `finalize_paid_order` database function that the Stripe webhook uses.
- **Stripe test mode:** put an `sk_test_` key in `STRIPE_SECRET_KEY` and the webhook secret in
  `STRIPE_WEBHOOK_SECRET`, and checkout switches to Stripe Checkout. Live keys are refused.
