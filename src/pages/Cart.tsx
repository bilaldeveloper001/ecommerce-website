import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCart } from "../cart";
import { CartLines, CartNotices, CheckoutButton, FreeShippingNote } from "../components/CartParts";
import { formatPrice, useMeta } from "../lib";

export default function CartPage() {
  useMeta("Cart", "Your Plainfold cart.");
  const cart = useCart();
  const q = cart.quote;
  const [codeInput, setCodeInput] = useState("");
  const [params] = useSearchParams();
  const cancelled = params.get("checkout") === "cancelled";

  function applyCode(e: FormEvent) {
    e.preventDefault();
    if (codeInput.trim()) cart.setCode(codeInput);
  }

  return (
    <div className="mx-auto max-w-page px-4 pt-8 md:px-8 md:pt-12">
      <h1 className="text-[32px] font-medium leading-tight tracking-tight md:text-[48px]">Cart</h1>
      {cancelled && cart.items.length > 0 && (
        <p role="status" className="mt-4 border border-line bg-linen p-3">
          Payment cancelled. Nothing was charged, and your cart is still here.
        </p>
      )}

      {cart.items.length === 0 ? (
        <div className="mt-8 border border-line p-8 text-center">
          <p>Your cart is empty.</p>
          <Link to="/" className="mt-3 inline-block underline underline-offset-4">
            Continue shopping
          </Link>
        </div>
      ) : !q ? (
        cart.error ? (
          <div role="alert" className="mt-8 border border-line p-6">
            <p className="text-rust">{cart.error}</p>
            <button type="button" onClick={cart.refresh} className="mt-3 underline underline-offset-4">
              Try again
            </button>
          </div>
        ) : (
          <p role="status" className="mt-8 text-taupe">
            Loading your cart…
          </p>
        )
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-16">
          <div className="space-y-4">
            {cart.error && (
              <p role="alert" className="text-rust">
                {cart.error}
              </p>
            )}
            <CartNotices quote={q} />
            <CartLines quote={q} />
          </div>

          <section aria-labelledby="summary-title" className="h-fit bg-linen p-6" aria-busy={cart.loading}>
            <h2 id="summary-title" className="text-xl font-medium">
              Order summary
            </h2>

            {q.discount_code ? (
              <div className="mt-6 flex items-center justify-between gap-3 text-sm">
                <p>
                  Code <span className="font-medium">{q.discount_code}</span> applied.
                </p>
                <button type="button" onClick={() => cart.setCode(null)} className="underline underline-offset-4">
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={applyCode} className="mt-6">
                <label htmlFor="discount-code" className="text-sm font-medium">
                  Discount code
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="discount-code"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    autoComplete="off"
                    autoCapitalize="characters"
                    aria-invalid={!!q.discount_error}
                    aria-describedby={q.discount_error ? "code-error" : undefined}
                    className="min-w-0 flex-1 rounded-sm border border-stone bg-canvas px-3 py-2 uppercase"
                  />
                  <button type="submit" className="rounded-sm border border-charcoal px-4 py-2 text-sm font-medium">
                    Apply
                  </button>
                </div>
                {q.discount_error && cart.code && (
                  <p id="code-error" role="alert" className="mt-2 text-sm text-rust">
                    {q.discount_error}{" "}
                    <button
                      type="button"
                      onClick={() => {
                        cart.setCode(null);
                        setCodeInput("");
                      }}
                      className="underline underline-offset-4"
                    >
                      Clear
                    </button>
                  </p>
                )}
              </form>
            )}

            <dl className="mt-6 space-y-2">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{formatPrice(q.subtotal_cents)}</dd>
              </div>
              {q.discount_cents > 0 && (
                <div className="flex justify-between">
                  <dt>Discount</dt>
                  <dd>−{formatPrice(q.discount_cents)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>Standard shipping</dt>
                <dd>{q.shipping_cents === 0 ? "Free" : formatPrice(q.shipping_cents)}</dd>
              </div>
              <div className="flex justify-between text-taupe">
                <dt>Tax</dt>
                <dd>Calculated at checkout</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-lg font-medium">
                <dt>Estimated total</dt>
                <dd>{formatPrice(q.total_cents)}</dd>
              </div>
            </dl>
            <div className="mt-4">
              <FreeShippingNote quote={q} />
            </div>
            <p className="mt-2 text-sm text-taupe">Express shipping ($18) can be chosen at checkout.</p>
            <div className="mt-6">
              <CheckoutButton quote={q} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
