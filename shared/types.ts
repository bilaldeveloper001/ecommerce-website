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
