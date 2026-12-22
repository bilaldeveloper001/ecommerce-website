import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import type { Order } from "../../shared/types";
import { US_STATES } from "../../shared/usStates";
import { OrderItems } from "../components/OrderSummary";
import { api, formatPrice, useMeta } from "../lib";

interface DemoSession {
  order: Order;
  shipping_options: { standard: number; express: number };
}

const GOOD_CARD = "4242424242424242";
const DECLINED_CARD = "4000000000000002";

const inputClass = "mt-1 w-full rounded-sm border border-stone bg-canvas px-3 py-2";

function checkCard(number: string, expiry: string, cvc: string): string | null {
  const digits = number.replace(/\s/g, "");
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(expiry.trim());
  if (!m || +m[1] < 1 || +m[1] > 12) return "Enter the expiry date as MM / YY.";
  const now = new Date();
  const lastDay = new Date(2000 + +m[2], +m[1], 0, 23, 59, 59);
  if (lastDay < now) return "That expiry date has passed. Use any future date.";
  if (!/^\d{3}$/.test(cvc.trim())) return "Enter any three-digit CVC.";
  if (digits === DECLINED_CARD) return "Your card was declined. Try the test card 4242 4242 4242 4242.";
  if (digits !== GOOD_CARD) return "This demo only accepts the test card 4242 4242 4242 4242. Never enter a real card.";
  return null;
}

function Field({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function DemoPay() {
  useMeta("Demo payment", "Pay for your Plainfold demo order with a test card.");
  const [params] = useSearchParams();
  const sessionId = params.get("session") ?? "";
  const navigate = useNavigate();
  const [data, setData] = useState<DemoSession | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [method, setMethod] = useState<"standard" | "express">("standard");
  const [payError, setPayError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    api<DemoSession>(`/checkout/demo/${encodeURIComponent(sessionId)}`)
      .then(setData)
      .catch((e: Error) => setLoadError(e.message));
  }, [sessionId]);

  async function cancel() {
    try {
      await api(`/checkout/demo/${encodeURIComponent(sessionId)}/cancel`, { method: "POST" });
    } catch {
    }
    navigate("/cart?checkout=cancelled");
  }

  async function pay(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    const cardError = checkCard(get("card"), get("expiry"), get("cvc"));
    if (cardError) {
      setPayError(cardError);
      return;
    }
    setPaying(true);
    setPayError(null);
    try {
      await api(`/checkout/demo/${encodeURIComponent(sessionId)}/pay`, {
        method: "POST",
        body: JSON.stringify({
          email: get("email"),
          name: get("name"),
          line1: get("line1"),
          line2: get("line2"),
          city: get("city"),
          state: get("state"),
          postal_code: get("postal_code"),
          shipping_method: method,
        }),
      });
      navigate(`/order/success?session_id=${encodeURIComponent(sessionId)}`);
    } catch (err) {
      setPayError((err as Error).message);
      setPaying(false);
    }
  }

  if (loadError || (data && data.order.status !== "pending")) {
    const done = data && data.order.status !== "cancelled";
    return (
      <div className="mx-auto max-w-2xl px-4 pt-8 md:pt-12" role="alert">
        <h1 className="text-[32px] font-medium leading-tight tracking-tight">
          {done ? "This order is already paid." : "This checkout is no longer open."}
        </h1>
        <p className="mt-4 text-taupe">{loadError ?? (done ? "There is nothing more to pay." : "It expired or was cancelled. Nothing was charged.")}</p>
        <Link
          to={done ? `/order/success?session_id=${encodeURIComponent(sessionId)}` : "/cart"}
          className="mt-6 inline-block underline underline-offset-4"
        >
          {done ? "View your order" : "Back to cart"}
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <p role="status" className="mx-auto max-w-page px-4 pt-12 text-taupe md:px-8">
        Loading checkout…
      </p>
    );
  }

  const { order, shipping_options } = data;
  const afterDiscount = order.subtotal_cents - order.discount_cents;
  const shipping = shipping_options[method];

  return (
    <div className="mx-auto max-w-page px-4 pt-8 md:px-8 md:pt-12">
      <h1 className="text-[32px] font-medium leading-tight tracking-tight md:text-[48px]">Checkout</h1>
      <p className="mt-3 border border-line bg-linen p-3 text-sm">
        Demo payment. No money is taken, and card details never leave your browser. Use card 4242 4242 4242 4242, any
        future date and any three-digit CVC. Use a made-up US address.
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-16">
        <form onSubmit={pay} className="space-y-8" >
          <fieldset className="space-y-4">
            <legend className="text-xl font-medium">Contact</legend>
            <Field label="Email" id="email">
              <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
            </Field>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-xl font-medium">Shipping address (US only)</legend>
            <Field label="Full name" id="name">
              <input id="name" name="name" required autoComplete="name" className={inputClass} />
            </Field>
            <Field label="Address" id="line1">
              <input id="line1" name="line1" required autoComplete="address-line1" className={inputClass} />
            </Field>
            <Field label="Apartment, suite (optional)" id="line2">
              <input id="line2" name="line2" autoComplete="address-line2" className={inputClass} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-[1fr_120px_140px]">
              <Field label="City" id="city">
                <input id="city" name="city" required autoComplete="address-level2" className={inputClass} />
              </Field>
              <Field label="State" id="state">
                <select id="state" name="state" required autoComplete="address-level1" defaultValue="" className={inputClass}>
                  <option value="" disabled>
                    Select
                  </option>
                  {US_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="ZIP code" id="postal_code">
                <input
                  id="postal_code"
                  name="postal_code"
                  required
                  inputMode="numeric"
                  pattern="\d{5}(-\d{4})?"
                  title="Five digits, like 10001"
                  autoComplete="postal-code"
                  className={inputClass}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-xl font-medium">Shipping method</legend>
            <div className="mt-4 divide-y divide-line border border-line">
              {(["standard", "express"] as const).map((m) => (
                <label key={m} className="flex cursor-pointer items-center gap-3 p-4">
                  <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} className="accent-charcoal" />
                  <span className="flex-1">
                    <span className="font-medium">{m === "standard" ? "Standard" : "Express"}</span>
                    <span className="block text-sm text-taupe">{m === "standard" ? "5 to 7 business days" : "2 business days"}</span>
                  </span>
                  <span>{shipping_options[m] === 0 ? "Free" : formatPrice(shipping_options[m])}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-xl font-medium">Payment (test card only)</legend>
            <Field label="Card number" id="card">
              <input
                id="card"
                name="card"
                required
                inputMode="numeric"
                autoComplete="off"
                placeholder="4242 4242 4242 4242"
                className={inputClass}
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Expiry (MM / YY)" id="expiry">
                <input id="expiry" name="expiry" required autoComplete="off" placeholder="12 / 30" className={inputClass} />
              </Field>
              <Field label="CVC" id="cvc">
                <input id="cvc" name="cvc" required inputMode="numeric" autoComplete="off" placeholder="123" className={inputClass} />
              </Field>
            </div>
          </fieldset>

          {payError && (
            <p role="alert" className="text-rust">
              {payError}
            </p>
          )}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={paying}
              className="rounded-sm bg-charcoal px-6 py-3 font-medium text-canvas hover:bg-charcoal/90 disabled:cursor-not-allowed disabled:bg-linen disabled:text-taupe"
            >
              {paying ? "Processing payment…" : `Pay ${formatPrice(afterDiscount + shipping)}`}
            </button>
            <button type="button" onClick={cancel} disabled={paying} className="underline underline-offset-4">
              Cancel and return to cart
            </button>
          </div>
        </form>

        <aside className="h-fit border border-line p-6 lg:sticky lg:top-24">
          <h2 className="text-xl font-medium">Order summary</h2>
          <div className="mt-4">
            <OrderItems order={order} />
          </div>
          <dl className="mt-4 space-y-2">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatPrice(order.subtotal_cents)}</dd>
            </div>
            {order.discount_cents > 0 && (
              <div className="flex justify-between">
                <dt>Discount</dt>
                <dd>−{formatPrice(order.discount_cents)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Tax</dt>
              <dd>{formatPrice(0)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-lg font-medium">
              <dt>Total</dt>
              <dd>{formatPrice(afterDiscount + shipping)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
