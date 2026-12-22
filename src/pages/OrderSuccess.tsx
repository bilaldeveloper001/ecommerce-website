import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { Order } from "../../shared/types";
import { useCart } from "../cart";
import { OrderItems, OrderTotals } from "../components/OrderSummary";
import { api, useMeta } from "../lib";

const POLL_MS = 1500;
const MAX_WAIT_MS = 45_000;

export default function OrderSuccess() {
  useMeta("Order confirmation", "Your Plainfold order confirmation.");
  const [params] = useSearchParams();
  const sessionId = params.get("session_id") ?? "";
  const cart = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const cleared = useRef(false);

  useEffect(() => {
    if (!sessionId) {
      setError("This confirmation link is missing its order reference.");
      return;
    }
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const started = Date.now();
    setTimedOut(false);
    setError(null);

    async function poll() {
      try {
        const o = await api<Order>(`/orders/by-session/${encodeURIComponent(sessionId)}`);
        if (stop) return;
        setOrder(o);
        if (o.status !== "pending") return;
      } catch (e) {
        if (stop) return;
        setError((e as Error).message);
        return;
      }
      if (Date.now() - started > MAX_WAIT_MS) setTimedOut(true);
      else timer = setTimeout(poll, POLL_MS);
    }
    poll();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [sessionId, attempt]);

  const confirmed = order && order.status !== "pending" && order.status !== "cancelled";
  useEffect(() => {
    if (confirmed && !cleared.current) {
      cleared.current = true;
      cart.clear();
    }
  }, [confirmed, cart]);

  return (
    <div className="mx-auto max-w-2xl px-4 pt-8 md:pt-12">
      {error ? (
        <div role="alert">
          <h1 className="text-[32px] font-medium leading-tight tracking-tight">We couldn’t load this order.</h1>
          <p className="mt-4 text-rust">{error}</p>
          <Link to="/cart" className="mt-6 inline-block underline underline-offset-4">
            Back to cart
          </Link>
        </div>
      ) : !order || order.status === "pending" ? (
        <div role="status" aria-live="polite">
          <h1 className="text-[32px] font-medium leading-tight tracking-tight">
            {timedOut ? "Still confirming your payment" : "Confirming your payment…"}
          </h1>
          <p className="mt-4 text-taupe">
            {timedOut
              ? "This is taking longer than usual. Your order will update once Stripe confirms the payment."
              : "This usually takes a few seconds. Please keep this page open."}
          </p>
          {timedOut && (
            <button type="button" onClick={() => setAttempt((a) => a + 1)} className="mt-6 rounded-sm border border-charcoal px-5 py-2.5 font-medium">
              Check again
            </button>
          )}
        </div>
      ) : order.status === "cancelled" ? (
        <div>
          <h1 className="text-[32px] font-medium leading-tight tracking-tight">This checkout was not completed.</h1>
          <p className="mt-4 text-taupe">Nothing was charged.</p>
          <Link to="/cart" className="mt-6 inline-block underline underline-offset-4">
            Back to cart
          </Link>
        </div>
      ) : (
        <div>
          <p className="text-moss">{order.status === "needs_review" ? "Payment received" : "Payment confirmed"}</p>
          <h1 className="mt-2 text-[32px] font-medium leading-tight tracking-tight md:text-[48px]">Thank you for your order.</h1>
          <p className="mt-4">
            Order number <span className="font-medium">{order.number}</span>
          </p>
          {order.status === "needs_review" ? (
            <p className="mt-2 border border-line bg-linen p-3">
              An item sold out while you were paying. We’ll review the order and refund anything we can’t send.
            </p>
          ) : (
            <p className="mt-2 text-taupe">This is a demo store, so nothing will ship and no confirmation email is sent.</p>
          )}

          <h2 className="mt-10 text-xl font-medium">Items</h2>
          <div className="mt-4">
            <OrderItems order={order} />
          </div>
          <div className="mt-6">
            <OrderTotals order={order} />
          </div>

          {order.shipping_address && (
            <>
              <h2 className="mt-10 text-xl font-medium">Shipping to</h2>
              <address className="mt-2 not-italic text-taupe">
                {order.shipping_address.name}
                <br />
                {order.shipping_address.line1}
                {order.shipping_address.line2 && <>, {order.shipping_address.line2}</>}
                <br />
                {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}
              </address>
            </>
          )}

          <Link to="/" className="mt-10 inline-block underline underline-offset-4">
            Continue shopping
          </Link>
        </div>
      )}
    </div>
  );
}
