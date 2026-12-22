import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { ProductCard, ProductListResponse } from "../../shared/types";
import { ErrorMessage, ProductGrid, ProductGridSkeleton } from "../components/ProductGrid";
import { ProductImage } from "../components/ProductImage";
import { api, CATEGORY_LINKS, useMeta } from "../lib";

const HERO_SLUG = "linen-wrap-dress";
const CATEGORY_COVERS: Record<string, string> = {
  women: "womens-poplin-shirt",
  men: "mens-oxford-shirt",
  shoes: "leather-low-sneaker",
  accessories: "leather-tote",
};

export default function Home() {
  useMeta("Premium basics", "Plainfold makes fewer, better basics: heavyweight tees, merino knits, denim, leather shoes and bags.");
  const [products, setProducts] = useState<ProductCard[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setError(null);
    api<ProductListResponse>("/products?sort=newest")
      .then((r) => setProducts(r.products))
      .catch((e: Error) => setError(e.message));
  }, [attempt]);

  const bySlug = (slug: string) => products?.find((p) => p.slug === slug);
  const hero = bySlug(HERO_SLUG);

  return (
    <>
      <section className="mx-auto grid max-w-page items-center gap-8 px-4 pt-6 md:grid-cols-2 md:gap-12 md:px-8 md:pt-10">
        <div className="order-2 md:order-1">
          <h1 className="text-[32px] font-medium leading-[1.1] tracking-tight md:text-[48px]">Fewer, better basics.</h1>
          <p className="mt-4 max-w-md text-lg text-taupe">
            Heavyweight cotton, fine merino, rigid denim and full-grain leather. Made to be worn often and kept for years.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link to="/shop/women" className="rounded-sm bg-charcoal px-6 py-3 font-medium text-canvas hover:bg-charcoal/90">
              Shop women
            </Link>
            <Link to="/shop/men" className="font-medium underline underline-offset-4">
              Shop men
            </Link>
          </div>
        </div>
        <div className="order-1 md:order-2">
          <ProductImage
            src={hero?.colors[0]?.image ?? null}
            alt={hero?.colors[0]?.alt ?? "Linen Wrap Dress"}
            label=""
            eager
          />
        </div>
      </section>

      <section aria-labelledby="categories-title" className="mx-auto mt-20 max-w-page px-4 md:px-8">
        <h2 id="categories-title" className="text-2xl font-medium">
          Shop by category
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATEGORY_LINKS.map((c) => {
            const cover = bySlug(CATEGORY_COVERS[c.slug]);
            return (
              <li key={c.slug}>
                <Link to={`/shop/${c.slug}`} className="group block">
                  <ProductImage src={cover?.colors[0]?.image ?? null} alt="" label="" />
                  <p className="mt-3 font-medium group-hover:underline group-hover:underline-offset-4">{c.name}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="new-title" className="mx-auto mt-20 max-w-page px-4 md:px-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="new-title" className="text-2xl font-medium">
            New arrivals
          </h2>
          <Link to="/search" className="underline underline-offset-4">
            Shop all
          </Link>
        </div>
        <div className="mt-6">
          {error ? (
            <ErrorMessage message={error} onRetry={() => setAttempt((a) => a + 1)} />
          ) : products ? (
            <ProductGrid products={products.slice(0, 8)} />
          ) : (
            <ProductGridSkeleton count={8} />
          )}
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-page px-4 md:px-8">
        <div className="border-t border-line pt-12 md:grid md:grid-cols-2 md:gap-12">
          <h2 className="text-2xl font-medium">Made to last, priced to be worn</h2>
          <div className="mt-4 space-y-4 text-taupe md:mt-0">
            <p>We make a short list of essentials and keep making them. No seasonal drops, no trend pieces.</p>
            <p>Every item lists its fabric, fit and care, so you know what you’re buying before you buy it. Standard shipping is free over $100, and returns are accepted for 30 days.</p>
          </div>
        </div>
      </section>
    </>
  );
}
