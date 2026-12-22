import { Link } from "react-router-dom";
import type { ProductCard as Card } from "../../shared/types";
import { formatPrice } from "../lib";
import { ProductImage } from "./ProductImage";

export function ProductCard({ product, eager = false }: { product: Card; eager?: boolean }) {
  const first = product.colors[0];
  return (
    <li>
      <Link to={`/product/${product.slug}`} className="group block focus-visible:outline-offset-4">
        <div className="relative">
          <ProductImage src={first?.image ?? null} alt={first?.alt ?? product.name} label={product.name} eager={eager} />
          {product.sold_out && (
            <span className="absolute left-2 top-2 rounded-sm bg-canvas px-2 py-1 text-xs font-medium">Sold out</span>
          )}
        </div>
        <p className="mt-3 font-medium group-hover:underline group-hover:underline-offset-4">{product.name}</p>
        <p className="mt-0.5">{formatPrice(product.price_cents)}</p>
        <p className="mt-0.5 text-sm text-taupe">
          {product.colors.length === 1 ? product.colors[0].name : product.colors.map((c) => c.name).join(", ")}
        </p>
      </Link>
    </li>
  );
}

export function ProductGrid({ products, eagerCount = 0 }: { products: Card[]; eagerCount?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} eager={i < eagerCount} />
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading products">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4" aria-hidden>
        {Array.from({ length: count }, (_, i) => (
          <li key={i}>
            <div className="aspect-[4/5] bg-linen" />
            <div className="mt-3 h-4 w-3/4 bg-linen" />
            <div className="mt-2 h-4 w-1/4 bg-linen" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ErrorMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="border border-line p-6">
      <p className="text-rust">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-3 underline underline-offset-4">
          Try again
        </button>
      )}
    </div>
  );
}
