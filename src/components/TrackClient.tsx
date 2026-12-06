"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { edgeUrl, formatINR } from "@/lib/queries";
import type { OrderStatusResponse } from "@/lib/types";

const STEPS = ["payment-pending", "placed", "shipped", "delivered"] as const;

function stepIndex(status: string): number {
  const i = STEPS.indexOf(status as (typeof STEPS)[number]);
  return i === -1 ? 1 : i; // unknown/legacy statuses render as "in progress"
}

const STEP_LABELS: Record<string, string> = {
  "payment-pending": "Awaiting payment",
  placed: "Placed",
  shipped: "Shipped",
  delivered: "Delivered",
};

export default function TrackClient() {
  const search = useSearchParams();
  const initialOrder = search.get("order") ?? "";
  const [order, setOrder] = useState(initialOrder);
  const [result, setResult] = useState<OrderStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const lookup = useCallback(async (num: string) => {
    if (!num.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(
        `${edgeUrl("order-status")}?order=${encodeURIComponent(num.trim())}`
      );
      if (!res.ok) {
        setError(
          "We couldn't find that order. Double-check the number — it looks like ORD-123456."
        );
        return;
      }
      setResult((await res.json()) as OrderStatusResponse);
    } catch {
      setError("Something went wrong. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialOrder) void lookup(initialOrder);
  }, [initialOrder, lookup]);

  const current = result ? stepIndex(result.status) : -1;
  const paid = result?.payment_status === "paid";

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
      <p className="label mb-6 flex items-center gap-3 text-fg-muted">
        <span className="inline-block h-px w-10 bg-fg/30" aria-hidden="true" />
        Order tracking
      </p>
      <h1 className="display text-4xl sm:text-5xl">Where&apos;s my GAMANA?</h1>
      <p className="mt-4 text-fg-muted">
        Enter the order number from your checkout (e.g. ORD-123456).
      </p>

      <form
        className="mt-8 flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(order);
        }}
      >
        <input
          className="input num flex-1"
          value={order}
          onChange={(e) => setOrder(e.target.value)}
          placeholder="ORD-123456…"
          aria-label="Order number"
          name="order"
          spellCheck={false}
          autoCapitalize="characters"
        />
        <button type="submit" className="btn-ink" disabled={loading}>
          {loading ? "Checking…" : "Track"}
        </button>
      </form>

      <div aria-live="polite">
        {error ? (
          <p className="mt-6 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>
        ) : null}
      </div>

      {result ? (
        <div className="card num mt-10 p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-display text-2xl font-semibold">{result.order_number}</p>
            <p className="text-sm text-fg-muted">
              {result.amount != null ? `${formatINR(result.amount)} · ` : ""}
              <span
                className={
                  result.payment_status === "paid"
                    ? "font-medium text-success"
                    : result.payment_status === "failed"
                      ? "font-medium text-danger"
                      : "font-medium text-accent-strong"
                }
              >
                {result.payment_status}
              </span>
            </p>
          </div>

          <ol className="mt-8 space-y-0">
            {STEPS.slice(1).map((step, i) => {
              const idx = i + 1; // matches stepIndex
              const reached = idx <= current && (idx > 1 ? paid || current >= idx : true);
              const isCurrent = idx === current;
              return (
                <li key={step} className="relative flex gap-4 pb-8 last:pb-0">
                  {idx < 3 ? (
                    <span
                      aria-hidden="true"
                      className={`absolute left-[11px] top-6 h-full w-0.5 ${
                        idx < current ? "bg-strong" : "bg-fg/15"
                      }`}
                    />
                  ) : null}
                  <span
                    className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                      reached ? "border-strong bg-strong text-fg-inverse" : "border-line bg-page text-transparent"
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <div>
                    <p className={`font-display font-semibold ${reached ? "text-fg" : "text-fg-faint"}`}>
                      {STEP_LABELS[step]}
                    </p>
                    {isCurrent ? (
                      <p className="mt-0.5 text-xs text-fg-muted">Current status</p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>

          {result.status === "payment-pending" ? (
            <p className="mt-4 rounded-xl bg-gold/15 px-4 py-3 text-sm text-fg">
              Payment is pending. If you completed it, give us a minute and refresh — the studio
              confirms payments as they land.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
