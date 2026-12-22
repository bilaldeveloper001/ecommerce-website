import { Link } from "react-router-dom";
import { useCart } from "../cart";
import { formatPrice } from "../lib";
import { CartLines, CartNotices, CheckoutButton, FreeShippingNote } from "./CartParts";
import { CloseIcon } from "./Icons";
import { useDialog } from "./useDialog";

export function CartPanel() {
  const cart = useCart();
  const ref = useDialog<HTMLDivElement>(cart.panelOpen, cart.closePanel);
  if (!cart.panelOpen) return null;
  const q = cart.quote;

  return (
    <div className="fixed inset-0 z-50">
      <div className="animate-fade absolute inset-0 bg-charcoal/40" onClick={cart.closePanel} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-panel-title"
        className="animate-slide absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-canvas"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="cart-panel-title" className="text-lg font-medium">
            Cart {cart.count > 0 && <span className="text-taupe">({cart.count})</span>}
          </h2>
          <button type="button" onClick={cart.closePanel} className="-m-2 p-2" aria-label="Close cart">
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.items.length === 0 ? (
            <div className="py-10 text-center">
              <p>Your cart is empty.</p>
              <Link to="/" onClick={cart.closePanel} className="mt-3 inline-block underline underline-offset-4">
                Continue shopping
              </Link>
            </div>
          ) : !q ? (
            cart.error ? <p role="alert" className="text-rust">{cart.error}</p> : <p role="status" className="text-taupe">Loading your cart…</p>
          ) : (
            <div className="space-y-4">
              {cart.error && <p role="alert" className="text-rust">{cart.error}</p>}
              <CartNotices quote={q} />
              <CartLines quote={q} compact onNavigate={cart.closePanel} />
            </div>
          )}
        </div>

        {q && q.lines.length > 0 && (
          <div className="space-y-3 border-t border-line px-5 py-4" aria-busy={cart.loading}>
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatPrice(q.subtotal_cents)}</span>
            </div>
            {q.discount_cents > 0 && (
              <div className="flex justify-between">
                <span>Discount ({q.discount_code})</span>
                <span>−{formatPrice(q.discount_cents)}</span>
              </div>
            )}
            <FreeShippingNote quote={q} />
            <Link
              to="/cart"
              onClick={cart.closePanel}
              className="block rounded-sm border border-charcoal px-5 py-2.5 text-center font-medium"
            >
              View cart
            </Link>
            <CheckoutButton quote={q} />
          </div>
        )}
      </div>
    </div>
  );
}
