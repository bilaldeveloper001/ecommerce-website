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

## Photo sources

All product photos are from [Unsplash](https://unsplash.com) under the [Unsplash License](https://unsplash.com/license) (free to use).
Each is cropped to 4:5 and saved as a 1,200 px wide WebP in `public/images/products/`.

| File | Photographer | Source |
|---|---|---|
| canvas-sneaker-black.webp | Giorgio Trovato | https://unsplash.com/photos/person-wearing-black-and-white-nike-high-top-sneakers-CoDJ3QwBQsI |
| canvas-sneaker-natural.webp | SJ 📸 | https://unsplash.com/photos/a-pair-of-white-sneakers-sitting-on-top-of-a-green-box-EgN1AQ37AuU |
| canvas-weekender-olive.webp | Lina Verovaya | https://unsplash.com/photos/person-in-blue-denim-jeans-and-black-leather-handbag-MZ6QNLG2tvY |
| chelsea-boot-black.webp | Lachlan Rennie | https://unsplash.com/photos/black-leather-boots-on-wooden-floor-abv1EdKdRnU |
| chelsea-boot-tan.webp | Husien Bisky | https://unsplash.com/photos/a-pair-of-polished-brown-leather-chelsea-boots-AwhukWqsfSs |
| cotton-twill-jacket-navy.webp | Bulbul Ahmed | https://unsplash.com/photos/blue-zip-up-hoodie-jacket-TcRaVI3LXds |
| cotton-twill-jacket-olive.webp | Kazi Mizan | https://unsplash.com/photos/a-man-sitting-in-a-chair-with-his-hands-on-his-knees-X2xX4HDuQNY |
| crossbody-bag-black.webp | Kateryna Hliznitsova | https://unsplash.com/photos/a-black-purse-sitting-on-top-of-a-pair-of-jeans-XmCXdGIT9Og |
| crossbody-bag-sand.webp | Volodymyr Kozhevnikov | https://unsplash.com/photos/beige-leather-bag-with-coral-FYWNzQnXgsk |
| fine-chain-necklace-gold.webp | Mathilde Langevin | https://unsplash.com/photos/gold-necklace-on-white-textile-v3hCo9Jljfo |
| fine-chain-necklace-silver.webp | Harper Sunday | https://unsplash.com/photos/silver-necklace-on-white-textile-kfbPmcPSMYg |
| french-terry-hoodie-black.webp | Rafay Ansari | https://unsplash.com/photos/a-man-standing-in-front-of-a-brick-wall-lETfyhB8g4Q |
| french-terry-hoodie-heather-gray.webp | Abraham Flores | https://unsplash.com/photos/a-man-with-a-beard-wearing-a-white-hoodie-VoP2WK9rTa4 |
| leather-belt-black.webp | Vetrivel Viswanathar | https://unsplash.com/photos/a-ring-on-a-table-ohcZPgCEBqk |
| leather-belt-brown.webp | saeed karimi | https://unsplash.com/photos/a-pair-of-brown-leather-belts-sitting-on-top-of-a-white-piece-of-paper-rH16wMV8ImM |
| leather-loafer-black.webp | taha siddiqui | https://unsplash.com/photos/black-loafers-with-white-background-NySU2CFS9Eo |
| leather-loafer-brown.webp | Husien Bisky | https://unsplash.com/photos/a-pair-of-brown-leather-loafers-on-a-stool-xPpfEQe0ZiY |
| leather-low-sneaker-black.webp | Adrian Regeci | https://unsplash.com/photos/a-pair-of-black-shoes-hanging-on-a-wall-4rDug1iO8iA |
| leather-low-sneaker-white.webp | The DK Photography | https://unsplash.com/photos/black-and-white-nike-sneakers-jc0o2j7T5LA |
| leather-slide-black.webp | Sincerely Media | https://unsplash.com/photos/black-and-brown-slide-sandals-mVgyRTUbrV4 |
| leather-slide-tan.webp | Virginia Marinova | https://unsplash.com/photos/a-woman-is-holding-a-pair-of-brown-sandals-RtEsvjHyYqY |
| leather-tote-black.webp | Sueda Dilli | https://unsplash.com/photos/a-black-bag-and-a-yellow-flower-on-a-ledge-Ebae3HwPO9Q |
| leather-tote-tan.webp | Ugluk Potroshitel | https://unsplash.com/photos/brown-leather-handbag-on-white-table-XwjrPFW7xw0 |
| linen-wrap-dress-natural.webp | Reistor | https://unsplash.com/photos/a-woman-poses-in-a-simple-linen-dress-dziVRZYOFpI |
| linen-wrap-dress-olive.webp | engin akyurt | https://unsplash.com/photos/person-wearing-green-dress-with-belt-iIN_YplJMuE |
| long-sleeve-henley-oat.webp | Ricardo Morales | https://unsplash.com/photos/man-in-white-dress-shirt-standing-near-green-plants-during-daytime-D_Y-BuWJvjw |
| mens-heavyweight-tee-black.webp | Or Hakim | https://unsplash.com/photos/a-man-wearing-a-black-shirt-zneickOATGk |
| mens-heavyweight-tee-oat.webp | omid bonyadian | https://unsplash.com/photos/a-man-with-a-beard-aXQZa7BImng |
| mens-heavyweight-tee-white.webp | Sahil Moosa | https://unsplash.com/photos/man-in-white-crew-neck-t-shirt-s27B05TjXxw |
| mens-merino-crew-charcoal.webp | HamZa NOUASRIA | https://unsplash.com/photos/man-in-black-long-sleeve-shirt-standing-beside-white-wall-WMDVjvLE8ls |
| mens-merino-crew-navy.webp | Gabriel Martin | https://unsplash.com/photos/a-man-in-a-black-sweater-is-posing-for-a-picture-Ml8nH8V1J5U |
| mens-oxford-shirt-pale-blue.webp | Neakasa | https://unsplash.com/photos/a-blue-shirt-hanging-on-a-wooden-stand-HGqPrIJAOBY |
| mens-oxford-shirt-white.webp | Ernest Flowers | https://unsplash.com/photos/smiling-man-in-white-shirt-HBeYD4Uve_U |
| mens-straight-jean-black.webp | Victor Melo | https://unsplash.com/photos/a-stylish-man-with-a-beard-sitting-on-a-stool-zSIUN5oTHdk |
| mens-straight-jean-indigo.webp | Pesce Huang | https://unsplash.com/photos/jeans-hang-on-a-wooden-hanger-nC4-PXzKZcI |
| merino-beanie-black.webp | Spencer Quast | https://unsplash.com/photos/man-in-black-knit-cap-kbZh26d-Ez0 |
| merino-beanie-camel.webp | Brandon Zacharias | https://unsplash.com/photos/a-woman-wearing-a-knitted-hat-in-the-snow--xOrRBn02XI |
| relaxed-chino-sand.webp | Victor Melo | https://unsplash.com/photos/man-in-dark-shirt-and-trousers-11EcYFbVGv0 |
| ribbed-tank-black.webp | Katerina Kitaeva | https://unsplash.com/photos/a-woman-with-her-eyes-closed-9U06VdVRVa8 |
| ribbed-tank-clay.webp | lo lindo | https://unsplash.com/photos/a-woman-wearing-a-tank-top-and-jeans-kyz5tVG6ATM |
| ribbed-tank-white.webp | Vishwanath Negi | https://unsplash.com/photos/a-woman-standing-in-front-of-a-black-background-fBUIGmRteOM |
| slip-midi-skirt-black.webp | Liviu Boldis | https://unsplash.com/photos/a-woman-in-a-white-shirt-and-black-skirt-_nJuveuZY1Y |
| slip-midi-skirt-champagne.webp | Devon Divine | https://unsplash.com/photos/woman-in-brown-dress-standing-on-the-road-x90Fh5ejNN8 |
| small-hoop-earrings-gold.webp | JESUS ECA | https://unsplash.com/photos/a-pair-of-gold-earrings-on-a-white-surface-DRbPrVTyTyA |
| small-hoop-earrings-silver.webp | Oscar Ramirez | https://unsplash.com/photos/a-close-up-of-a-person-wearing-a-pair-of-earrings-d6YwUFnPvCQ |
| wide-leg-trouser-black.webp | Zulfugar Karimov | https://unsplash.com/photos/woman-in-black-standing-in-front-of-modern-building-uE2nfhvV-9Y |
| wide-leg-trouser-sand.webp | Sergey Sokolov | https://unsplash.com/photos/a-woman-poses-elegantly-on-a-wooden-stool-8FruAR7J1Ow |
| womens-heavyweight-tee-black.webp | engin akyurt | https://unsplash.com/photos/person-wearing-oversized-black-t-shirt-sKGxVtKAGx0 |
| womens-heavyweight-tee-white.webp | Jonathan Mattson | https://unsplash.com/photos/a-white-t-shirt-hanging-on-a-white-wall-fiA7sq2PdnQ |
| womens-merino-crew-charcoal.webp | Tamara Harhai | https://unsplash.com/photos/girl-in-gray-sweater-covering-her-face-with-her-hand-4rHYOxAugsg |
| womens-merino-crew-oat.webp | Valna Studio | https://unsplash.com/photos/person-wearing-grey-knit-sweater-mU88MlEFcoU |
| womens-poplin-shirt-white.webp | Amirhossein Soltani | https://unsplash.com/photos/a-person-with-the-arms-crossed-ctc26srDL3Y |
| womens-straight-jean-black.webp | Екатерина Балабанова | https://unsplash.com/photos/a-woman-standing-on-top-of-a-white-block-dEm0Q474o-g |
| womens-straight-jean-mid-blue.webp | KAi'S PHOTOGRAPHY | https://unsplash.com/photos/woman-in-white-tank-top-and-blue-denim-jeans-sitting-on-white-chair-2s3GhhJz2uY |
| wool-blend-coat-camel.webp | The AW Creative Digital Marketing | https://unsplash.com/photos/woman-in-brown-coat-standing-on-sidewalk-during-daytime-0gS2Ia5a-Pw |
| wool-blend-coat-charcoal.webp | Tim Bernhard | https://unsplash.com/photos/a-woman-in-a-coat-is-standing-in-the-woods-PxOFgjEviHE |
| wool-scarf-charcoal.webp | Ilyuza Mingazova | https://unsplash.com/photos/a-woman-wrapped-in-a-blanket-looking-down-NhYioD2ThbQ |
| wool-scarf-oat.webp | Sebastian Laverde | https://unsplash.com/photos/a-woman-with-a-scarf-around-her-neck-VMtaQ-H88Os |
