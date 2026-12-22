import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import type { ProductListResponse, SortKey } from "../../shared/types";
import { ErrorMessage, ProductGrid, ProductGridSkeleton } from "../components/ProductGrid";
import { api, CATEGORY_LINKS, useMeta } from "../lib";
import NotFound from "./NotFound";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

const PRICES = [
  { label: "Any price", min: "", max: "" },
  { label: "Up to $75", min: "", max: "75" },
  { label: "$75 to $150", min: "75", max: "150" },
  { label: "$150 and up", min: "150", max: "" },
];

const DESCRIPTIONS: Record<string, string> = {
  women: "Women’s tees, shirts, knits, trousers, jeans, skirts, dresses and coats.",
  men: "Men’s tees, shirts, knits, hoodies, chinos, jeans and jackets.",
  shoes: "Leather sneakers, canvas sneakers, loafers, Chelsea boots and slides in US sizes.",
  accessories: "Leather bags, gold and silver jewelry, belts, scarves and beanies.",
};

const csv = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

function ToggleChip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-w-11 rounded-sm border px-3 py-2 text-sm ${pressed ? "border-charcoal bg-charcoal text-canvas" : "border-stone hover:border-charcoal"}`}
    >
      {children}
    </button>
  );
}

export function ShopPage({ mode }: { mode: "category" | "search" }) {
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [data, setData] = useState<ProductListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const requestId = useRef(0);

  const cat = CATEGORY_LINKS.find((c) => c.slug === category);
  const q = mode === "search" ? (params.get("q") ?? "").trim() : "";
  const sizes = csv(params.get("size"));
  const colors = csv(params.get("color"));
  const min = params.get("min") ?? "";
  const max = params.get("max") ?? "";
  const sort = (SORTS.some((s) => s.value === params.get("sort")) ? params.get("sort") : "newest") as SortKey;
  const activeCount = sizes.length + colors.length + (min || max ? 1 : 0);

  const title = mode === "search" ? (q ? `Search: ${q}` : "All products") : cat?.name ?? "";
  useMeta(title, mode === "search" ? "Search Plainfold by product, category or color." : cat ? DESCRIPTIONS[cat.slug] : undefined);

  const apiQuery = new URLSearchParams();
  if (cat) apiQuery.set("category", cat.slug);
  if (q) apiQuery.set("q", q);
  for (const k of ["size", "color", "min", "max"]) if (params.get(k)) apiQuery.set(k, params.get(k)!);
  apiQuery.set("sort", sort);
  const apiKey = apiQuery.toString();

  useEffect(() => {
    if (mode === "category" && !cat) return;
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    api<ProductListResponse>(`/products?${apiKey}`)
      .then((r) => id === requestId.current && setData(r))
      .catch((e: Error) => id === requestId.current && setError(e.message))
      .finally(() => id === requestId.current && setLoading(false));
  }, [apiKey, mode, cat, attempt]);

  if (mode === "category" && !cat) return <NotFound />;

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next);
  }
  const toggle = (key: "size" | "color", list: string[], value: string) =>
    update({ [key]: (list.includes(value) ? list.filter((x) => x !== value) : [...list, value]).join(",") });
  const clearFilters = () => update({ size: null, color: null, min: null, max: null });

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    navigate(value ? `/search?q=${encodeURIComponent(value)}` : "/search");
  }

  const facets = data?.facets;
  const products = data?.products ?? [];

  return (
    <div className="mx-auto max-w-page px-4 pt-8 md:px-8 md:pt-12">
      <h1 className="text-[32px] font-medium leading-tight tracking-tight md:text-[48px]">{title}</h1>

      {mode === "search" && (
        <form role="search" onSubmit={onSearch} className="mt-6 flex max-w-xl gap-3">
          <label htmlFor="search-input" className="sr-only">
            Search products
          </label>
          <input
            id="search-input"
            key={q}
            name="q"
            type="search"
            defaultValue={q}
            autoFocus={!q}
            placeholder="Search by product, category or color"
            className="min-w-0 flex-1 rounded-sm border border-stone bg-canvas px-3 py-2.5 placeholder:text-taupe"
          />
          <button type="submit" className="rounded-sm border border-charcoal px-5 py-2.5 font-medium">
            Search
          </button>
        </form>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            aria-controls="filters"
            className="rounded-sm border border-stone px-4 py-2 text-sm lg:hidden"
          >
            Filters{activeCount > 0 && ` (${activeCount})`}
          </button>
          <p className="text-sm text-taupe" aria-live="polite">
            {loading ? "Loading…" : `${products.length} ${products.length === 1 ? "product" : "products"}`}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span>Sort</span>
          <select
            value={sort}
            onChange={(e) => update({ sort: e.target.value === "newest" ? null : e.target.value })}
            className="rounded-sm border border-stone bg-canvas px-3 py-2"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-8 lg:grid lg:grid-cols-[220px_1fr] lg:gap-10">
        <aside id="filters" aria-label="Filters" className={`${filtersOpen ? "block" : "hidden"} mb-10 space-y-8 lg:block`}>
          {facets && facets.sizes.length > 1 && (
            <fieldset>
              <legend className="font-medium">Size</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {facets.sizes.map((s) => (
                  <ToggleChip key={s} pressed={sizes.includes(s)} onClick={() => toggle("size", sizes, s)}>
                    {s}
                  </ToggleChip>
                ))}
              </div>
            </fieldset>
          )}
          {facets && facets.colors.length > 1 && (
            <fieldset>
              <legend className="font-medium">Color</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {facets.colors.map((c) => (
                  <ToggleChip key={c} pressed={colors.includes(c)} onClick={() => toggle("color", colors, c)}>
                    {c}
                  </ToggleChip>
                ))}
              </div>
            </fieldset>
          )}
          <fieldset>
            <legend className="font-medium">Price</legend>
            <div className="mt-3 space-y-2">
              {PRICES.map((p) => (
                <label key={p.label} className="flex cursor-pointer items-center gap-3">
                  <input
                    type="radio"
                    name="price"
                    checked={min === p.min && max === p.max}
                    onChange={() => update({ min: p.min || null, max: p.max || null })}
                    className="h-4 w-4 accent-charcoal"
                  />
                  {p.label}
                </label>
              ))}
            </div>
          </fieldset>
          {activeCount > 0 && (
            <button type="button" onClick={clearFilters} className="text-sm underline underline-offset-4">
              Clear filters
            </button>
          )}
        </aside>

        <div>
          {error ? (
            <ErrorMessage message={error} onRetry={() => setAttempt((a) => a + 1)} />
          ) : loading && !data ? (
            <ProductGridSkeleton />
          ) : products.length > 0 ? (
            <div className={loading ? "opacity-60 transition-opacity duration-150" : "transition-opacity duration-150"}>
              <ProductGrid products={products} eagerCount={4} />
            </div>
          ) : activeCount > 0 ? (
            <div className="border border-line p-8 text-center">
              <p>No products match these filters.</p>
              <button type="button" onClick={clearFilters} className="mt-3 underline underline-offset-4">
                Clear filters
              </button>
            </div>
          ) : (
            <div>
              <p>
                No results for “{q}”. Try a product name, category or color, such as “merino” or “black”.
              </p>
              {data && data.suggestions.length > 0 && (
                <>
                  <h2 className="mt-10 text-xl font-medium">You might like</h2>
                  <div className="mt-6">
                    <ProductGrid products={data.suggestions} />
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
