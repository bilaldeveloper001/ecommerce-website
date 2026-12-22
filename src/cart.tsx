import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { CartQuote } from "../shared/types";
import { api, ApiError } from "./lib";

export interface CartItem {
  variant_id: string;
  quantity: number;
}

const ITEMS_KEY = "plainfold.cart";
const CODE_KEY = "plainfold.code";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface CartContextValue {
  items: CartItem[];
  code: string | null;
  quote: CartQuote | null;
  loading: boolean;
  error: string | null;
  count: number;
  panelOpen: boolean;
  openPanel: () => void;
  closePanel: () => void;
  add: (variantId: string, stock: number) => string | null;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  setCode: (code: string | null) => void;
  clear: () => void;
  refresh: () => void;
  checkingOut: boolean;
  checkoutError: string | null;
  checkout: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    const raw = load<CartItem[]>(ITEMS_KEY, []);
    return Array.isArray(raw) ? raw.filter((i) => i && typeof i.variant_id === "string" && i.quantity > 0) : [];
  });
  const [code, setCodeState] = useState<string | null>(() => load<string | null>(CODE_KEY, null));
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
  }, [items]);
  useEffect(() => {
    if (code) localStorage.setItem(CODE_KEY, JSON.stringify(code));
    else localStorage.removeItem(CODE_KEY);
  }, [code]);

  useEffect(() => {
    const id = ++requestId.current;
    if (items.length === 0) {
      setQuote(null);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    api<CartQuote>("/cart/quote", { method: "POST", body: JSON.stringify({ items, code }) })
      .then((q) => {
        if (id !== requestId.current) return;
        setQuote(q);
        setError(null);
        setItems((cur) => {
          let changed = false;
          const next = cur.flatMap((it) => {
            const line = q.lines.find((l) => l.variant_id === it.variant_id);
            if (!line) {
              changed = true;
              return [];
            }
            if (line.quantity > 0 && line.quantity < it.quantity) {
              changed = true;
              return [{ ...it, quantity: line.quantity }];
            }
            return [it];
          });
          return changed ? next : cur;
        });
      })
      .catch((e: Error) => {
        if (id === requestId.current) setError(e.message);
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });
  }, [items, code, tick]);

  const add = useCallback(
    (variantId: string, stock: number) => {
      const existing = items.find((i) => i.variant_id === variantId)?.quantity ?? 0;
      if (stock <= 0) return "This size is sold out.";
      if (existing + 1 > stock) return `Only ${stock} left, and ${existing === 1 ? "it’s" : "they’re all"} in your bag.`;
      setItems((cur) =>
        existing
          ? cur.map((i) => (i.variant_id === variantId ? { ...i, quantity: i.quantity + 1 } : i))
          : [...cur, { variant_id: variantId, quantity: 1 }],
      );
      setPanelOpen(true);
      setCheckoutError(null);
      return null;
    },
    [items],
  );

  const value: CartContextValue = {
    items,
    code,
    quote,
    loading,
    error,
    count: items.reduce((n, i) => n + i.quantity, 0),
    panelOpen,
    openPanel: () => setPanelOpen(true),
    closePanel: () => setPanelOpen(false),
    add,
    setQuantity: (variantId, quantity) =>
      setItems((cur) =>
        quantity <= 0
          ? cur.filter((i) => i.variant_id !== variantId)
          : cur.map((i) => (i.variant_id === variantId ? { ...i, quantity } : i)),
      ),
    remove: (variantId) => setItems((cur) => cur.filter((i) => i.variant_id !== variantId)),
    setCode: (c) => setCodeState(c ? c.trim().toUpperCase() : null),
    clear: () => {
      setItems([]);
      setCodeState(null);
    },
    refresh: () => setTick((t) => t + 1),
    checkingOut,
    checkoutError,
    checkout: async () => {
      setCheckingOut(true);
      setCheckoutError(null);
      try {
        const { url } = await api<{ url: string }>("/checkout", { method: "POST", body: JSON.stringify({ items, code }) });
        window.location.assign(url);
      } catch (e) {
        setCheckoutError((e as Error).message);
        if (e instanceof ApiError && e.status === 409) setTick((t) => t + 1);
        setCheckingOut(false);
      }
    },
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
