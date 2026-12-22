import { createClient } from "@supabase/supabase-js";
import { CATEGORIES, DISCOUNT_CODES, PRODUCTS, STOCK_OVERRIDES } from "./catalog.js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env first.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

const slugify = (s: string) =>
  s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function seededStock(sku: string): number {
  let h = 2166136261;
  for (const ch of sku) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return 4 + (Math.abs(h) % 22);
}

function fail(step: string, error: { message: string } | null): asserts error is null {
  if (error) {
    console.error(`${step} failed: ${error.message}`);
    process.exit(1);
  }
}

async function main() {
  if (PRODUCTS.length !== 30) throw new Error(`Catalog has ${PRODUCTS.length} products, expected 30`);

  const { data: cats, error: catErr } = await db
    .from("categories")
    .upsert(CATEGORIES, { onConflict: "slug" })
    .select("id, slug");
  fail("categories", catErr);
  const catId = new Map(cats!.map((c) => [c.slug, c.id as string]));

  const now = Date.now();
  const productRows = PRODUCTS.map((p, i) => ({
    category_id: catId.get(p.category)!,
    name: p.name,
    slug: p.slug,
    description: p.description,
    fabric: p.fabric,
    fit: p.fit,
    care: p.care,
    price_cents: p.price * 100,
    status: "active",
    created_at: new Date(now - i * 86_400_000).toISOString(),
  }));
  const { data: prods, error: prodErr } = await db
    .from("products")
    .upsert(productRows, { onConflict: "slug" })
    .select("id, slug");
  fail("products", prodErr);
  const prodId = new Map(prods!.map((p) => [p.slug, p.id as string]));

  const variantRows: Record<string, unknown>[] = [];
  const imageRows: Record<string, unknown>[] = [];
  for (const p of PRODUCTS) {
    const id = prodId.get(p.slug)!;
    p.colors.forEach((color, ci) => {
      imageRows.push({
        product_id: id,
        color,
        url: `/images/products/${p.slug}-${slugify(color)}.webp`,
        alt: `${p.name} in ${color}`,
        sort_order: 0,
      });
      p.sizes.forEach((size, si) => {
        const sku = `PF-${slugify(p.slug)}-${slugify(color)}-${slugify(size)}`.toUpperCase();
        const override = STOCK_OVERRIDES[`${p.slug}|${color}|${size}`];
        variantRows.push({
          product_id: id,
          color,
          size,
          sku,
          stock: override ?? seededStock(sku),
          sort_order: ci * 100 + si,
        });
      });
    });
  }

  const { error: varErr } = await db.from("variants").upsert(variantRows, { onConflict: "sku" });
  fail("variants", varErr);

  const { error: imgErr } = await db
    .from("product_images")
    .upsert(imageRows, { onConflict: "product_id,color,sort_order" });
  fail("product_images", imgErr);

  const { error: codeErr } = await db.from("discount_codes").upsert(DISCOUNT_CODES, { onConflict: "code" });
  fail("discount_codes", codeErr);

  const { count } = await db.from("products").select("id", { count: "exact", head: true });
  const soldOut = variantRows.filter((v) => v.stock === 0).length;
  const low = variantRows.filter((v) => (v.stock as number) > 0 && (v.stock as number) <= 3).length;
  console.log(
    `Seeded ${count} products, ${variantRows.length} variants (${soldOut} sold out, ${low} low stock), ` +
      `${imageRows.length} images, ${DISCOUNT_CODES.length} discount codes.`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
