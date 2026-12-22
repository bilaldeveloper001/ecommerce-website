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
