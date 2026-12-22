export type SortKey = "newest" | "price_asc" | "price_desc";

export interface ProductColor {
  name: string;
  image: string | null;
  alt: string;
}

export interface ProductCard {
  id: string;
  slug: string;
  name: string;
  category: { name: string; slug: string };
  price_cents: number;
  colors: ProductColor[];
  sold_out: boolean;
  created_at: string;
}

export interface ProductListResponse {
  products: ProductCard[];
  facets: { sizes: string[]; colors: string[]; min_price_cents: number; max_price_cents: number };
  suggestions: ProductCard[];
}

export interface Variant {
  id: string;
  color: string;
  size: string;
  stock: number;
}

export interface ProductDetail extends ProductCard {
  description: string;
  fabric: string;
  fit: string;
  care: string;
  sizes: string[];
  variants: Variant[];
}

export interface CartLine {
  variant_id: string;
  product_id: string;
  slug: string;
  name: string;
  color: string;
  size: string;
  image: string | null;
  alt: string;
  unit_price_cents: number;
  quantity: number;
  stock: number;
  line_total_cents: number;
}

export interface CartQuote {
  lines: CartLine[];
  subtotal_cents: number;
  discount_cents: number;
  discount_code: string | null;
  discount_error: string | null;
  shipping_cents: number;
  free_shipping_remaining_cents: number;
  total_cents: number;
  item_count: number;
  notices: string[];
}
