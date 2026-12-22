# Plainfold: product requirements

Dec 22, 2026 · @Muhammad Bilal

Plainfold is a demo online store selling premium basics to US shoppers: 30 products, a full purchase flow in Stripe test mode, and a complete admin panel. It is a portfolio piece, so no real orders are taken. The target is a live demo within two hours of starting the build.

## Goals and scope

The demo succeeds if a prospective client can open one link, buy something with a test card, then see that order arrive in the admin panel.

**Goals**

1. Prove custom e-commerce skill: a real cart, checkout, stock control and admin, not a theme.
2. Look like a credible US premium brand on both phone and desktop.
3. Be safe to share publicly: no real payments, no real customer data at risk.

**Target shopper:** US adults aged 25 to 45 who buy fewer, better basics at $40 to $200. They mostly browse on a phone and want fit, fabric, shipping cost and returns answered before checkout.

**In scope:** storefront, guest and account checkout, order history, wishlist, reviews, discount codes, full admin panel, 30 products.

**Out of scope:** AI features of any kind, live payments, real shipping labels, native mobile apps, multiple currencies or languages, gift cards, loyalty points, and selling outside the US.

## Two-hour build plan

Two hours is tight for this scope, so the build runs in priority order and the store is shippable from 1:30. Steps 1 to 4 are the core. Step 5 is the part most likely to spill into a second session.

**Before the clock starts:** create the Supabase project, Stripe account (test mode), GitHub repo and Vercel project, and download one photo per product. Choosing photos can easily use up the two hours by itself.

| Step | Time | Build | Done when |
| --- | --- | --- | --- |
| 1. Foundation | 0:00–0:15 | React app, Express API, database tables, 30 seeded products, first deploy | The live URL lists products from Supabase |
| 2. Storefront | 0:15–0:50 | Design tokens, header, home, category, search, product page, cart | A shopper can add a size and color to the cart on a phone |
| 3. Checkout | 0:50–1:10 | Stripe Checkout, webhook, order record, stock update, confirmation page | A test payment creates one paid order and lowers stock |
| 4. Accounts and core admin | 1:10–1:30 | Sign up, sign in, order history, admin login, products, orders | The owner can edit a product and mark an order shipped |
| 5. Extras | 1:30–1:50 | Discount codes, wishlist, reviews, dashboard, remaining admin pages | Each one works end to end or is hidden |
| 6. Final check | 1:50–2:00 | Acceptance checklist on the live URL | Every core item passes |

**If time runs short, cut in this order:** customers page, dashboard chart, review moderation, wishlist, reviews, discount codes. Hide an unfinished feature completely. Never leave a dead button.

## Pages

The site has 16 page types in three areas. Main navigation is Women, Men, Shoes, Accessories, with search, wishlist, account and cart icons on the right.

| Area | Page | Route | Purpose |
| --- | --- | --- | --- |
| Store | Home | `/` | Hero, four categories, new arrivals, brand statement |
| Store | Category | `/shop/:category` | Product grid with filters and sorting |
| Store | Search | `/search?q=` | Results in the same grid |
| Store | Product | `/product/:slug` | Photos, size and color, details, reviews |
| Store | Cart | `/cart` | Edit items, apply a discount code, start checkout |
| Store | Confirmation | `/order/success` | Order number, items and totals |
| Store | Information | `/info/:page` | Shipping, returns, size guide, privacy, terms, contact |
| Store | Not found | `*` | Clear message with links to the four categories |
| Account | Sign in and sign up | `/account/login` | Email and password |
| Account | Orders | `/account/orders` | Order list, status and detail |
| Account | Wishlist | `/account/wishlist` | Saved products |
| Admin | Dashboard | `/admin` | Sales figures, recent orders, low stock |
| Admin | Products | `/admin/products` | List, add, edit, stock by variant |
| Admin | Orders | `/admin/orders` | List, detail, status changes |
| Admin | Discounts and reviews | `/admin/marketing` | Manage codes, moderate reviews |
| Admin | Customers | `/admin/customers` | Accounts with order count and total spent |

## Storefront requirements

Everything here is in the first version. Browse, product, cart and checkout are core; accounts, wishlist, reviews and discounts follow in the build order above.

### Browse and search

- Filter by size, color and price range. Sort by newest, price low to high, and price high to low.
- Filters live in the URL, so a filtered page can be shared and the back button works.
- Each card shows photo, name, price, available colors and a “Sold out” label when no variant has stock.
- Search matches product name, category and color. No results shows four suggested products.

### Product page

- Color selection changes the photo. Sizes with no stock are visible but cannot be selected.
- “Add to cart” without a size prompts for one beside the size selector.
- Fabric, fit, care, shipping cost and returns are readable without leaving the page.
- Low stock is shown only when it is true: 3 or fewer left in the chosen variant.

### Cart

- Adding an item opens a side panel with the cart. The cart survives a page refresh.
- Quantity cannot exceed stock. The cart shows subtotal, discount, and how much more is needed for free shipping.

### Checkout

1. The shopper selects “Checkout”. No account is required.
2. The server re-reads prices, stock and the discount code, then creates a pending order and a Stripe Checkout session.
3. Stripe’s hosted page collects email, US shipping address, shipping method and card.
4. Stripe notifies the server by webhook. The server marks the order paid and lowers stock in one database transaction.
5. The shopper lands on the confirmation page, which waits for the paid status before showing success.

- A repeated webhook must never create a second order or lower stock twice.
- If stock ran out during payment, the order is flagged for the owner to refund.
- A cancelled payment returns to a cart that is still full.

### Accounts and order history

- Sign up and sign in with email and password. Order history shows date, items, total and status.
- Orders placed as a guest stay with the confirmation page; they are not attached to an account later.

### Wishlist

- A heart on cards and product pages saves the product. A signed-out shopper is asked to sign in, then returned to the same product.

### Reviews

- Only a signed-in shopper with a paid order for the product can review it, once, with 1 to 5 stars and text.
- Reviews stay hidden until approved. The product page shows the average and the count, and says “No reviews yet” when empty.

### Discount codes

- Codes are a percentage or a fixed dollar amount, with optional minimum spend, expiry date and usage limit.
- One code per order. An invalid code states the reason, such as “This code needs a $100 minimum.”
- Seed two working codes: `WELCOME10` (10% off) and `TAKE20` ($20 off orders over $150).

## Admin requirements

The admin has two roles, so prospects can explore it without breaking the demo.

- **Owner:** full access. Only you hold this login.
- **Viewer:** sees every admin page but cannot save. Customer emails are masked. This is the login you share with prospects.

| Page | The owner can |
| --- | --- |
| Dashboard | See revenue, order count and average order value for the last 30 days, a daily sales chart, recent orders, and variants with 3 or fewer left |
| Products | Add, edit, hide or archive products; upload photos; set price, colors, sizes and stock per variant |
| Orders | Filter by status; open an order; move it from paid to shipped to delivered; refund through Stripe test mode |
| Discounts and reviews | Create, pause and expire codes; approve or reject reviews |
| Customers | Search accounts; see order count, total spent and order history |

- Products with past orders are archived, not deleted, so old orders keep their details.
- Every save shows a clear success or error message. Refund and archive ask for confirmation.
- Both roles are checked on the server for every request, not only hidden in the interface.

## Launch catalog

The store launches with exactly 30 products: 9 women’s, 8 men’s, 5 shoes and 8 accessories. All prices are in US dollars, before tax.

| # | Product | Category | Price (USD) | Colors |
| --- | --- | --- | --- | --- |
| 1 | Women’s Heavyweight Tee | Women | 48 | White, Black, Oat |
| 2 | Ribbed Tank | Women | 42 | White, Black, Clay |
| 3 | Women’s Poplin Shirt | Women | 98 | White, Pale Blue |
| 4 | Women’s Merino Crew | Women | 128 | Oat, Charcoal |
| 5 | Wide-Leg Trouser | Women | 138 | Black, Sand |
| 6 | Women’s Straight Jean | Women | 128 | Mid Blue, Black |
| 7 | Slip Midi Skirt | Women | 118 | Champagne, Black |
| 8 | Linen Wrap Dress | Women | 168 | Natural, Olive |
| 9 | Wool-Blend Coat | Women | 200 | Camel, Charcoal |
| 10 | Men’s Heavyweight Tee | Men | 48 | White, Black, Oat |
| 11 | Long-Sleeve Henley | Men | 68 | Oat, Navy |
| 12 | Men’s Oxford Shirt | Men | 98 | White, Pale Blue |
| 13 | Men’s Merino Crew | Men | 138 | Charcoal, Navy |
| 14 | French Terry Hoodie | Men | 118 | Heather Gray, Black |
| 15 | Relaxed Chino | Men | 108 | Sand, Olive |
| 16 | Men’s Straight Jean | Men | 128 | Indigo, Black |
| 17 | Cotton Twill Jacket | Men | 188 | Olive, Navy |
| 18 | Leather Low Sneaker | Shoes | 148 | White, Black |
| 19 | Canvas Sneaker | Shoes | 88 | Natural, Black |
| 20 | Leather Loafer | Shoes | 178 | Black, Brown |
| 21 | Chelsea Boot | Shoes | 198 | Black, Tan |
| 22 | Leather Slide | Shoes | 78 | Tan, Black |
| 23 | Leather Tote | Accessories | 198 | Black, Tan |
| 24 | Crossbody Bag | Accessories | 148 | Black, Sand |
| 25 | Canvas Weekender | Accessories | 138 | Natural, Olive |
| 26 | Small Hoop Earrings | Accessories | 58 | Gold, Silver |
| 27 | Fine Chain Necklace | Accessories | 78 | Gold, Silver |
| 28 | Leather Belt | Accessories | 68 | Black, Brown |
| 29 | Wool Scarf | Accessories | 78 | Oat, Charcoal |
| 30 | Merino Beanie | Accessories | 40 | Black, Camel |

**US sizes**

- Women’s and men’s tops, dresses, skirts and coats: XS to XL
- Women’s trousers and jeans: 24 to 32 waist
- Men’s chinos and jeans: 28 to 38 waist
- Shoes: women’s 5 to 11 and men’s 7 to 13, whole sizes
- Belt: S, M, L. All other accessories: one size

Seed each variant with 0 to 25 units. Include at least one sold-out variant and one with 3 or fewer left, so both states can be shown.

## Design direction

Plainfold should feel like a quiet, sunlit shop: warm neutrals, one typeface, large photos and very little decoration.

| Token | Hex | Use |
| --- | --- | --- |
| Canvas | #FAF7F2 | Page background |
| Linen | #F1EBE1 | Photo backgrounds, panels, footer |
| Line | #E3DACD | Decorative dividers |
| Stone | #8C8172 | Input borders and inactive icons, never text |
| Taupe | #6B635A | Secondary text |
| Charcoal | #2B2825 | Main text and primary buttons |
| Moss | #3F6B4F | Success and in-stock messages |
| Rust | #9B2C1F | Errors and sale prices |

Every text color above was checked against Canvas and passes the 4.5:1 contrast minimum. The lowest is Taupe at 5.5:1.

- **Type:** Instrument Sans throughout, in regular and medium. Large headings 48 px on desktop and 32 px on phones; body 16 px; small text never below 13 px.
- **Layout:** 1,360 px maximum width. Product grid of 4 columns on desktop, 3 on tablet, 2 on phones.
- **Shape:** square photo corners, 2 px radius on buttons and inputs, no shadows, no gradients.
- **Buttons:** one solid Charcoal button per view. Everything else is outlined or a text link.
- **Motion:** 150 to 200 ms fades and the cart panel slide only. Respect the reduced-motion setting.
- **States:** design loading, empty, error, sold-out and focus states for every page, not only the ideal one.
- **Voice:** short and factual. “Heavyweight cotton. Boxy fit.” No exclamation marks or countdown timers.

### Photography

- Use free stock photos from sites such as Unsplash and Pexels. Check each photo’s license, and avoid visible brand logos.
- Crop everything to 4:5 with a neutral background and a similar warm tone. Save as WebP, 1,200 px wide.
- One strong photo per product is enough for launch. A second photo is a later improvement.
- When a photo’s color doesn’t match a variant, offer only the color shown rather than a mismatched swatch.

## Architecture

*Diagram: Every price, order and stock change goes through the Node API (System architecture · 4 parts)*

+ React app (Vite, Tailwind) · Storefront, account and admin pages · Holds no secret keys
+ Stripe Checkout (test mode) · Address, shipping method and card · Card details never reach our server
+ Node.js + Express API · Calculates prices and discounts · Checks owner and viewer roles · Creates orders and lowers stock
+ Supabase · Postgres database · Email and password sign-in · Product photos added in admin
+ React app (Vite, Tailwind) → Node.js + Express API: API requests
+ React app (Vite, Tailwind) → Stripe Checkout (test mode): sent to pay
+ Node.js + Express API → Supabase: reads and writes
+ Stripe Checkout (test mode) → Node.js + Express API: payment confirmed (webhook)

The browser also talks to Supabase directly for sign-in only. All product, order and admin data goes through the API.

- **Front end:** React, Vite, TypeScript, Tailwind CSS, React Router.
- **Back end:** Node.js and Express in TypeScript, with Zod to validate every request.
- **Hosting:** one Vercel project. The React build is served as static files, and the Express app is exported from `api/index.ts` with `/api/*` routed to it. Vercel runs [an Express app as a single function](https://vercel.com/docs/frameworks/backend/express).
- **Webhook:** the Stripe route needs the raw request body, so register it before `express.json()`.

**Environment variables**

| Variable | Where it lives |
| --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser, safe to expose |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Server only |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Server only, test-mode values |
| `APP_URL` | Server only, used for Stripe return links |

## Data model and API

Ten tables hold the store. Money is stored in whole cents, never decimals.

| Table | Key fields |
| --- | --- |
| `profiles` | user id, name, role (customer, viewer, owner) |
| `categories` | name, slug, sort order |
| `products` | category, name, slug, description, fabric, fit, care, price in cents, status |
| `product_images` | product, color, URL, alt text, sort order |
| `variants` | product, color, size, SKU, stock |
| `orders` | number, user (optional), email, status, subtotal, discount, shipping, tax, total, address, Stripe session id (unique) |
| `order_items` | order, variant, and a copy of the name, color, size and price at purchase |
| `wishlist_items` | user and product (unique together) |
| `reviews` | product, user, rating, text, status, sample flag |
| `discount_codes` | code, type, value, minimum spend, expiry, usage limit, times used, active |

**Order statuses:** pending, paid, shipped, delivered, refunded, cancelled, needs review.

**Access:** turn on Row Level Security for every table and add no public policies. The browser then cannot read tables directly. The API uses the secret key, which [bypasses Row Level Security](https://supabase.com/docs/guides/api/api-keys), so the API must check the user and role itself on every request.

| Endpoint | Purpose | Who |
| --- | --- | --- |
| `GET /api/products`, `GET /api/products/:slug` | List, filter, search and product detail | Anyone |
| `POST /api/cart/quote` | Server-calculated totals, stock check, discount check | Anyone |
| `POST /api/checkout` | Create a pending order and Stripe session | Anyone |
| `POST /api/webhooks/stripe` | Mark paid, lower stock | Stripe, signature verified |
| `GET /api/orders/by-session/:id` | Confirmation page | Holder of the session id |
| `GET /api/me/orders` | Order history | Signed-in shopper |
| `GET, POST, DELETE /api/me/wishlist` | Wishlist | Signed-in shopper |
| `POST /api/products/:id/reviews` | Submit a review | Verified buyer |
| `GET /api/admin/*` | Read admin data | Owner, viewer |
| `POST, PATCH /api/admin/*` | Change admin data, refund | Owner only |

## US market requirements

The demo should behave like a US store while making clear that nothing is really for sale. This section is product guidance, not legal advice.

| Topic | In the demo | Before any real store launches |
| --- | --- | --- |
| Format | US dollars, US sizes, inches, US states and ZIP codes, American English | Same |
| Shipping | Standard $8, free over $100 after discount; express $18; US addresses only | Ship within the stated time, or [within 30 days if none is stated](https://ftc.gov/business-guidance/resources/business-guide-ftcs-mail-internet-or-telephone-order-merchandise-rule). Offer a refund when an order is delayed |
| Returns | 30-day policy page, clearly marked as sample text | A real policy reviewed for the business |
| Sales tax | Cart says “Tax calculated at checkout”; use Stripe Tax in test mode if setup is quick, otherwise show $0 | Rules differ by state, so get tax advice before collecting |
| Reviews | Label every seeded review “Sample review” | Remove them all. The [FTC bars fake consumer reviews](https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers) |
| Accessibility | Target WCAG 2.1 AA | Same target. The [ADA covers businesses open to the public](https://www.ada.gov/resources/web-guidance) |

**Demo notice:** a slim bar on every store page reads “Demo store. Nothing ships. Pay with test card 4242 4242 4242 4242.” It also asks visitors to use a made-up US address and never a real card.

## Quality bar and acceptance checklist

The demo is ready to share when every core item passes on the live URL, on a phone and on a desktop.

**Targets:** Lighthouse mobile scores of 85 or higher for performance and 95 or higher for accessibility; largest content visible within 2.5 seconds on the home and product pages.

**Search engines:** give each page its own title and description, and add product structured data. Keep the demo set to `noindex` so real shoppers don’t find it.

### Core

- [ ] All 30 products appear with a photo, price and at least one size
- [ ] Filters, sorting and search return correct results and survive a refresh
- [ ] A sold-out size cannot be added to the cart
- [ ] A guest pays with 4242 4242 4242 4242 and sees an order number
- [ ] Card 4000 0000 0000 0002 is declined and creates no paid order
- [ ] Sending the same webhook twice leaves one order and one stock change
- [ ] Changing a price in the browser does not change the amount charged
- [ ] The owner sees the new order and can mark it shipped
- [ ] A signed-out visitor and a normal customer cannot open or call the admin
- [ ] The whole purchase works with a keyboard only
- [ ] No secret key appears in the browser code or the GitHub repo

### Extras

- [ ] `WELCOME10` takes 10% off, and an expired code explains why it failed
- [ ] The wishlist is still there after signing out and back in
- [ ] A buyer can review once, and the review appears only after approval
- [ ] The viewer login sees every admin page and every save is refused
- [ ] Dashboard revenue equals the sum of paid orders for the period

Test cards take any future expiry date and any three-digit CVC ([Stripe testing guide](https://docs.stripe.com/testing.md)).

## Assumptions to confirm

These were chosen as sensible defaults and are easy to change before the build starts.

1. **Name:** Plainfold has not been checked for trademarks or domain availability. Do this before publishing.
2. **Prices and products:** all 30 items and their prices are invented for the demo.
3. **Shipping and returns:** $8 standard, $18 express, free over $100, 30-day returns.
4. **Hosting:** Vercel, on its free address until a domain is chosen.
5. **Email:** no order emails in the first version, and email confirmation is off at sign-up. The confirmation page does that job.
6. **Viewer login:** shared with prospects, read-only.

**After the first version:** order emails, a second photo per product, a one-click demo data reset, and prerendered pages for search engines if this becomes a real store.
