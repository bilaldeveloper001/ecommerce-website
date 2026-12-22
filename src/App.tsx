import { useEffect, useState } from "react";
import type { ProductCard, ProductListResponse } from "../shared/types";
import { api, formatPrice } from "./lib";

function ProductImage({ product }: { product: ProductCard }) {
  const [failed, setFailed] = useState(false);
  const color = product.colors[0];
  return (
    <div className="aspect-[4/5] bg-linen">
      {color?.image && !failed ? (
        <img
          src={color.image}
          alt={color.alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center p-4 text-center text-sm text-taupe" aria-hidden>
          {product.name}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [state, setState] = useState<
    { kind: "loading" } | { kind: "error"; message: string } | { kind: "ok"; products: ProductCard[] }
  >({ kind: "loading" });

  useEffect(() => {
    api<ProductListResponse>("/products")
      .then((r) => setState({ kind: "ok", products: r.products }))
      .catch((e: Error) => setState({ kind: "error", message: e.message }));
  }, []);

  return (
    <>
      <p className="bg-charcoal px-4 py-2 text-center text-[13px] text-canvas">
        Demo store. Nothing ships. Pay with test card 4242 4242 4242 4242. Use a made-up US address, never a real card.
      </p>
      <main className="mx-auto max-w-page px-4 py-10 md:px-8">
        <h1 className="text-[32px] font-medium leading-tight md:text-[48px]">Plainfold</h1>

        {state.kind === "loading" && <p className="mt-8 text-taupe">Loading products…</p>}
        {state.kind === "error" && (
          <p role="alert" className="mt-8 text-rust">
            {state.message}
          </p>
        )}
        {state.kind === "ok" && (
          <>
            <p className="mt-2 text-taupe">{state.products.length} products</p>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
              {state.products.map((p) => (
                <li key={p.id}>
                  <ProductImage product={p} />
                  <p className="mt-3 font-medium">{p.name}</p>
                  <p className="text-taupe">
                    {formatPrice(p.price_cents)} · {p.colors.map((c) => c.name).join(", ")}
                  </p>
                  {p.sold_out && <p className="text-rust">Sold out</p>}
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </>
  );
}
