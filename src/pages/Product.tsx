import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import type { ProductDetail } from "../../shared/types";
import { useCart } from "../cart";
import { ErrorMessage } from "../components/ProductGrid";
import { ProductImage } from "../components/ProductImage";
import { api, ApiError, formatPrice, useMeta } from "../lib";
import NotFound from "./NotFound";

function useProductJsonLd(p: ProductDetail | null) {
  useEffect(() => {
    if (!p) return;
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      description: p.description,
      sku: p.slug,
      image: p.colors.filter((c) => c.image).map((c) => new URL(c.image!, location.origin).href),
      brand: { "@type": "Brand", name: "Plainfold" },
      offers: {
        "@type": "Offer",
        price: (p.price_cents / 100).toFixed(2),
        priceCurrency: "USD",
        availability: p.sold_out ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
        url: location.href,
      },
    });
    document.head.appendChild(el);
    return () => el.remove();
  }, [p]);
}

export default function ProductPage() {
  const { slug = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const cart = useCart();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [error, setError] = useState<{ message: string; status: number } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [chosenColor, setChosenColor] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [sizePrompt, setSizePrompt] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const sizeGroup = useRef<HTMLFieldSetElement>(null);

  useEffect(() => {
    setProduct(null);
    setError(null);
    setChosenColor(null);
    setSize(null);
    setSizePrompt(false);
    setAddError(null);
    api<ProductDetail>(`/products/${encodeURIComponent(slug)}`)
      .then(setProduct)
      .catch((e: Error) => setError({ message: e.message, status: e instanceof ApiError ? e.status : 0 }));
  }, [slug, attempt]);

  useMeta(product?.name ?? "", product ? `${product.description} ${formatPrice(product.price_cents)}.` : undefined);
  useProductJsonLd(product);

  if (error?.status === 404) return <NotFound />;
  if (error) {
    return (
      <div className="mx-auto max-w-page px-4 py-12 md:px-8">
        <ErrorMessage message={error.message} onRetry={() => setAttempt((a) => a + 1)} />
      </div>
    );
  }
  if (!product) {
    return (
      <div role="status" aria-label="Loading product" className="mx-auto grid max-w-page gap-8 px-4 py-8 md:grid-cols-2 md:gap-12 md:px-8 md:py-12">
        <div className="aspect-[4/5] bg-linen" />
        <div className="space-y-4">
          <div className="h-10 w-3/4 bg-linen" />
          <div className="h-6 w-1/4 bg-linen" />
          <div className="h-24 bg-linen" />
        </div>
      </div>
    );
  }

  const isColor = (c: string | null): c is string => !!c && product.colors.some((x) => x.name === c);
  const urlColor = params.get("color");
  const colorName = isColor(chosenColor) ? chosenColor : isColor(urlColor) ? urlColor : product.colors[0].name;
  const color = product.colors.find((c) => c.name === colorName)!;
  const variantFor = (s: string) => product.variants.find((v) => v.color === colorName && v.size === s);
  const colorSoldOut = !product.variants.some((v) => v.color === colorName && v.stock > 0);
  const oneSize = product.sizes.length === 1;
  const selectedSize = oneSize ? product.sizes[0] : size;
  const selected = selectedSize ? variantFor(selectedSize) : undefined;

  function chooseColor(name: string) {
    setChosenColor(name);
    const next = new URLSearchParams(params);
    next.set("color", name);
    setParams(next, { replace: true });
    setAddError(null);
    if (size && !product!.variants.some((v) => v.color === name && v.size === size && v.stock > 0)) setSize(null);
  }

  function addToCart() {
    setAddError(null);
    if (!selected) {
      setSizePrompt(true);
      sizeGroup.current?.querySelector<HTMLButtonElement>("button:not([disabled])")?.focus();
      return;
    }
    const err = cart.add(selected.id, selected.stock);
    if (err) setAddError(err);
  }

  return (
    <div className="mx-auto max-w-page px-4 py-6 md:px-8 md:py-10">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-taupe">
        <Link to={`/shop/${product.category.slug}`} className="underline-offset-4 hover:text-charcoal hover:underline">
          {product.category.name}
        </Link>
        <span aria-hidden> / </span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <ProductImage src={color.image} alt={color.alt} label={`${product.name} in ${color.name}`} eager />

        <div>
          <h1 className="text-[32px] font-medium leading-tight tracking-tight md:text-[40px]">{product.name}</h1>
          <p className="mt-2 text-xl">{formatPrice(product.price_cents)}</p>
          <p className="mt-4 text-taupe">{product.description}</p>

          {product.colors.length > 1 ? (
            <fieldset className="mt-8">
              <legend className="font-medium">
                Color: <span className="font-normal">{colorName}</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-pressed={c.name === colorName}
                    onClick={() => chooseColor(c.name)}
                    className={`rounded-sm border px-4 py-2 text-sm ${c.name === colorName ? "border-charcoal ring-1 ring-charcoal" : "border-stone hover:border-charcoal"}`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : (
            <p className="mt-8">
              <span className="font-medium">Color:</span> {colorName}
            </p>
          )}

          {oneSize ? (
            <p className="mt-6">
              <span className="font-medium">Size:</span> One size
            </p>
          ) : (
            <fieldset ref={sizeGroup} className="mt-6" aria-describedby={sizePrompt && !size ? "size-prompt" : undefined}>
              <legend className="flex w-full flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium">
                  Size{size && <span className="font-normal">: {size}</span>}
                </span>
                {sizePrompt && !size && (
                  <span id="size-prompt" role="alert" className="text-sm text-rust">
                    Select a size.
                  </span>
                )}
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.sizes.map((s) => {
                  const v = variantFor(s);
                  const out = !v || v.stock === 0;
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={out}
                      aria-pressed={size === s}
                      aria-label={out ? `${s}, sold out` : s}
                      onClick={() => {
                        setSize(s);
                        setSizePrompt(false);
                        setAddError(null);
                      }}
                      className={`min-w-12 rounded-sm border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:border-line disabled:text-taupe disabled:line-through ${
                        size === s ? "border-charcoal bg-charcoal text-canvas" : "border-stone hover:border-charcoal"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              <Link to="/info/size-guide" className="mt-3 inline-block text-sm underline underline-offset-4">
                Size guide
              </Link>
            </fieldset>
          )}

          <p className="mt-6 min-h-6 text-sm" aria-live="polite">
            {colorSoldOut ? (
              <span className="text-rust">{color.name} is sold out.</span>
            ) : selected ? (
              selected.stock === 0 ? (
                <span className="text-rust">Sold out.</span>
              ) : selected.stock <= 3 ? (
                <span>Only {selected.stock} left.</span>
              ) : (
                <span className="text-moss">In stock.</span>
              )
            ) : null}
          </p>

          <button
            type="button"
            onClick={addToCart}
            disabled={colorSoldOut || selected?.stock === 0}
            className="mt-3 w-full rounded-sm bg-charcoal px-6 py-3.5 font-medium text-canvas hover:bg-charcoal/90 disabled:cursor-not-allowed disabled:bg-linen disabled:text-taupe"
          >
            {colorSoldOut ? "Sold out" : "Add to cart"}
          </button>
          {addError && (
            <p role="alert" className="mt-3 text-sm text-rust">
              {addError}
            </p>
          )}

          <dl className="mt-10 divide-y divide-line border-y border-line">
            {[
              ["Fabric", product.fabric],
              ["Fit", product.fit],
              ["Care", product.care],
              ["Shipping", "Standard $8, free on orders over $100. Express $18. US addresses only."],
              ["Returns", "Return unworn items within 30 days of delivery."],
            ].map(([term, detail]) => (
              <div key={term} className="grid grid-cols-[100px_1fr] gap-4 py-4">
                <dt className="font-medium">{term}</dt>
                <dd className="text-taupe">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
