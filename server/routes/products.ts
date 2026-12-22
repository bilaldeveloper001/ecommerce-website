import { Router } from "express";
import { z } from "zod";
import { db } from "../db.js";
import { HttpError } from "../errors.js";
import type {
  ProductCard,
  ProductDetail,
  ProductListResponse,
  SortKey,
} from "../../shared/types.js";

export const productsRouter = Router();

interface Row {
  id: string;
  slug: string;
  name: string;
  description: string;
  fabric: string;
  fit: string;
  care: string;
  price_cents: number;
  created_at: string;
  category: { name: string; slug: string; sort_order: number };
  images: { color: string; url: string; alt: string; sort_order: number }[];
  variants: { id: string; color: string; size: string; stock: number; sort_order: number }[];
}

const SELECT = `
  id, slug, name, description, fabric, fit, care, price_cents, created_at,
  category:categories!inner(name, slug, sort_order),
  images:product_images(color, url, alt, sort_order),
  variants(id, color, size, stock, sort_order)
`;

async function loadActiveProducts(): Promise<Row[]> {
  const { data, error } = await db().from("products").select(SELECT).eq("status", "active");
  if (error) throw error;
  const rows = data as unknown as Row[];
  for (const r of rows) {
    r.variants.sort((a, b) => a.sort_order - b.sort_order);
    r.images.sort((a, b) => a.sort_order - b.sort_order);
  }
  return rows;
}

const unique = <T>(xs: T[]) => [...new Set(xs)];

const LETTER_SIZES = ["XS", "S", "M", "L", "XL"];
function sizeRank(size: string): number {
  const letter = LETTER_SIZES.indexOf(size);
  if (letter >= 0) return letter;
  if (/^\d+$/.test(size)) return 100 + Number(size);
  const shoe = /^([WM]) (\d+)$/.exec(size);
  if (shoe) return (shoe[1] === "W" ? 200 : 300) + Number(shoe[2]);
  return 1000;
}

function colorsOf(r: Row) {
  return unique(r.variants.map((v) => v.color)).map((name) => {
    const img = r.images.find((i) => i.color === name);
    return { name, image: img?.url ?? null, alt: img?.alt ?? `${r.name} in ${name}` };
  });
}

function toCard(r: Row): ProductCard {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: { name: r.category.name, slug: r.category.slug },
    price_cents: r.price_cents,
    colors: colorsOf(r),
    sold_out: !r.variants.some((v) => v.stock > 0),
    created_at: r.created_at,
  };
}

const list = (s: string | undefined) =>
  s ? s.split(",").map((x) => x.trim()).filter(Boolean) : [];

const ListQuery = z.object({
  category: z.enum(["women", "men", "shoes", "accessories"]).optional(),
  q: z.string().trim().max(100).optional(),
  size: z.string().max(500).optional(),
  color: z.string().max(500).optional(),
  min: z.coerce.number().min(0).optional(),
  max: z.coerce.number().min(0).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc"]).default("newest"),
});

function matchesSearch(r: Row, q: string): boolean {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const haystack = [r.name.replace(/’/g, "'"), r.category.name, ...unique(r.variants.map((v) => v.color))]
    .join(" ")
    .toLowerCase();
  return terms.every((t) => haystack.includes(t.replace(/’/g, "'")));
}

function sortRows(rows: Row[], sort: SortKey) {
  const by: Record<SortKey, (a: Row, b: Row) => number> = {
    newest: (a, b) => b.created_at.localeCompare(a.created_at),
    price_asc: (a, b) => a.price_cents - b.price_cents || a.name.localeCompare(b.name),
    price_desc: (a, b) => b.price_cents - a.price_cents || a.name.localeCompare(b.name),
  };
  return rows.sort(by[sort]);
}

productsRouter.get("/", async (req, res) => {
  const query = ListQuery.parse(req.query);
  const all = await loadActiveProducts();

  let scoped = all;
  if (query.category) scoped = scoped.filter((r) => r.category.slug === query.category);
  if (query.q) scoped = scoped.filter((r) => matchesSearch(r, query.q!));

  const sizes = list(query.size);
  const colors = list(query.color);
  const minCents = query.min != null ? Math.round(query.min * 100) : null;
  const maxCents = query.max != null ? Math.round(query.max * 100) : null;

  const filtered = scoped.filter((r) => {
    if (sizes.length && !r.variants.some((v) => sizes.includes(v.size) && v.stock > 0)) return false;
    if (colors.length && !r.variants.some((v) => colors.includes(v.color))) return false;
    if (minCents != null && r.price_cents < minCents) return false;
    if (maxCents != null && r.price_cents > maxCents) return false;
    return true;
  });

  const scopedVariants = scoped.flatMap((r) => r.variants);
  const prices = scoped.map((r) => r.price_cents);
  const body: ProductListResponse = {
    products: sortRows(filtered, query.sort).map(toCard),
    facets: {
      sizes: unique(scopedVariants.map((v) => v.size)).sort((a, b) => sizeRank(a) - sizeRank(b)),
      colors: unique(scopedVariants.map((v) => v.color)).sort(),
      min_price_cents: prices.length ? Math.min(...prices) : 0,
      max_price_cents: prices.length ? Math.max(...prices) : 0,
    },
    suggestions:
      query.q && filtered.length === 0
        ? sortRows(all.filter((r) => r.variants.some((v) => v.stock > 0)), "newest").slice(0, 4).map(toCard)
        : [],
  };
  res.json(body);
});

productsRouter.get("/:slug", async (req, res) => {
  const slug = z.string().regex(/^[a-z0-9-]{1,100}$/).parse(req.params.slug);
  const { data, error } = await db()
    .from("products")
    .select(SELECT)
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, "Product not found.");
  const r = data as unknown as Row;
  r.variants.sort((a, b) => a.sort_order - b.sort_order);
  r.images.sort((a, b) => a.sort_order - b.sort_order);

  const body: ProductDetail = {
    ...toCard(r),
    description: r.description,
    fabric: r.fabric,
    fit: r.fit,
    care: r.care,
    sizes: unique(r.variants.map((v) => v.size)),
    variants: r.variants.map(({ id, color, size, stock }) => ({ id, color, size, stock })),
  };
  res.json(body);
});
