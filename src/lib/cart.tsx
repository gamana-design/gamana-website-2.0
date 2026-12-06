"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { CartItem } from "./types";

/**
 * Bag — localStorage key `gamana.bag.v1` (per the GAMANA site system spec).
 * Items are keyed by slug + size; quantity is capped by a sanity max of 99.
 */
const BAG_KEY = "gamana.bag.v1";

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  ready: boolean;
  addItem: (item: CartItem) => void;
  setQty: (slug: string, size: string | null, qty: number) => void;
  removeItem: (slug: string, size: string | null) => void;
  clearBag: () => void;
  toast: (message: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function sameLine(a: CartItem, slug: string, size: string | null): boolean {
  return a.slug === slug && (a.size ?? null) === (size ?? null);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BAG_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(
            parsed.filter(
              (i): i is CartItem =>
                !!i &&
                typeof i === "object" &&
                typeof (i as CartItem).slug === "string" &&
                typeof (i as CartItem).price === "number"
            )
          );
        }
      }
    } catch {
      /* corrupted bag — start fresh */
    }
    setReady(true);
  }, []);

  const persist = useCallback((next: CartItem[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(BAG_KEY, JSON.stringify(next));
    } catch {
      /* storage full/blocked — ignore */
    }
  }, []);

  const toast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const addItem = useCallback(
    (item: CartItem) => {
      const qty = Math.max(1, Math.min(99, Math.floor(item.qty)));
      setItems((prev) => {
        const existing = prev.find((i) => sameLine(i, item.slug, item.size));
        const next = existing
          ? prev.map((i) =>
              sameLine(i, item.slug, item.size)
                ? { ...i, qty: Math.min(99, i.qty + qty) }
                : i
            )
          : [...prev, { ...item, qty }];
        try {
          window.localStorage.setItem(BAG_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
      toast(`${item.name}${item.size ? ` · ${item.size}` : ""} added to bag`);
    },
    [toast]
  );

  const setQty = useCallback(
    (slug: string, size: string | null, qty: number) => {
      setItems((prev) => {
        const next =
          qty <= 0
            ? prev.filter((i) => !sameLine(i, slug, size))
            : prev.map((i) =>
                sameLine(i, slug, size) ? { ...i, qty: Math.min(99, qty) } : i
              );
        try {
          window.localStorage.setItem(BAG_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
    },
    []
  );

  const removeItem = useCallback((slug: string, size: string | null) => {
    setItems((prev) => {
      const next = prev.filter((i) => !sameLine(i, slug, size));
      try {
        window.localStorage.setItem(BAG_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const clearBag = useCallback(() => {
    persist([]);
  }, [persist]);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((n, i) => n + i.qty, 0);
    const total = items.reduce((n, i) => n + i.qty * i.price, 0);
    return { items, count, total, ready, addItem, setQty, removeItem, clearBag, toast };
  }, [items, ready, addItem, setQty, removeItem, clearBag, toast]);

  return (
    <CartContext.Provider value={value}>
      {children}
      {toastMsg ? (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm text-bone shadow-lg shadow-ink/20"
        >
          {toastMsg}
          <a href="/checkout" className="ml-3 underline decoration-gold underline-offset-4">
            View bag
          </a>
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
