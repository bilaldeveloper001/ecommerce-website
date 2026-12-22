import { Link } from "react-router-dom";
import type { CartQuote } from "../../shared/types";
import { useCart } from "../cart";
import { formatPrice } from "../lib";
import { MinusIcon, PlusIcon } from "./Icons";
import { ProductImage } from "./ProductImage";

export function CartLines({ quote, compact = false, onNavigate }: { quote: CartQuote; compact?: boolean; onNavigate?: () => void }) {
  const cart = useCart();
  return (
    <ul className="divide-y divide-line border-y border-line">
      {quote.lines.map((l) => {
        const soldOut = l.stock === 0;
        const label = `${l.name}, ${l.color}, size ${l.size}`;
        return (
          <li key={l.variant_id} className="flex gap-4 py-4">
            <Link to={`/product/${l.slug}?color=${encodeURIComponent(l.color)}`} onClick={onNavigate} className={compact ? "w-20 shrink-0" : "w-24 shrink-0 md:w-32"} tabIndex={-1} aria-hidden>
              <ProductImage src={l.image} alt="" label="" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex justify-between gap-3">
                <Link to={`/product/${l.slug}?color=${encodeURIComponent(l.color)}`} onClick={onNavigate} className="font-medium hover:underline hover:underline-offset-4">
                  {l.name}
                </Link>
                <p className="shrink-0">{formatPrice(soldOut ? 0 : l.line_total_cents)}</p>
              </div>
              <p className="text-sm text-taupe">
                {l.color} · {l.size}
                {!soldOut && l.quantity > 1 && ` · ${formatPrice(l.unit_price_cents)} each`}
              </p>
              <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                {soldOut ? (
                  <p className="text-sm text-rust">Sold out</p>
                ) : (
                  <div className="flex items-center border border-stone rounded-sm" role="group" aria-label={`Quantity for ${label}`}>
                    <button
                      type="button"
                      className="p-2 disabled:text-stone"
                      aria-label="Decrease quantity"
                      disabled={l.quantity <= 1}
                      onClick={() => cart.setQuantity(l.variant_id, l.quantity - 1)}
                    >
                      <MinusIcon />
                    </button>
                    <span className="min-w-8 text-center" aria-live="polite">{l.quantity}</span>
                    <button
                      type="button"
                      className="p-2 disabled:text-stone"
                      aria-label={l.quantity >= l.stock ? `Increase quantity (only ${l.stock} in stock)` : "Increase quantity"}
                      disabled={l.quantity >= l.stock}
                      onClick={() => cart.setQuantity(l.variant_id, l.quantity + 1)}
                    >
                      <PlusIcon />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  className="text-sm text-taupe underline underline-offset-4 hover:text-charcoal"
                  onClick={() => cart.remove(l.variant_id)}
                  aria-label={`Remove ${label}`}
                >
                  Remove
                </button>
              </div>
              {!soldOut && l.quantity >= l.stock && l.stock <= 3 && <p className="mt-2 text-sm text-taupe">Only {l.stock} left.</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function FreeShippingNote({ quote }: { quote: CartQuote }) {
  return (
    <p className="text-sm">
      {quote.free_shipping_remaining_cents > 0 ? (
        <>Add {formatPrice(quote.free_shipping_remaining_cents)} more for free standard shipping.</>
      ) : (
        <span className="text-moss">Your order ships free with standard shipping.</span>
      )}
    </p>
  );
}

export function CartNotices({ quote }: { quote: CartQuote }) {
  if (quote.notices.length === 0) return null;
  return (
    <div role="status" className="border border-line bg-linen p-3 text-sm">
      {quote.notices.map((n) => (
        <p key={n}>{n}</p>
      ))}
    </div>
  );
}

export function CheckoutButton({ quote }: { quote: CartQuote }) {
  const cart = useCart();
  const hasSoldOut = quote.lines.some((l) => l.stock === 0);
  return (
    <div>
      <button
        type="button"
        onClick={cart.checkout}
        disabled={cart.checkingOut || cart.loading || hasSoldOut}
        className="w-full rounded-sm bg-charcoal px-5 py-3 font-medium text-canvas hover:bg-charcoal/90 disabled:cursor-not-allowed disabled:bg-linen disabled:text-taupe"
      >
        {cart.checkingOut ? "Opening secure checkout…" : "Checkout"}
      </button>
      {hasSoldOut && <p className="mt-2 text-sm text-rust">Remove sold-out items to check out.</p>}
      {cart.checkoutError && (
        <p role="alert" className="mt-2 text-sm text-rust">
          {cart.checkoutError}
        </p>
      )}
      <p className="mt-2 text-xs text-taupe">No account needed. Pay with test card 4242 4242 4242 4242.</p>
    </div>
  );
}
