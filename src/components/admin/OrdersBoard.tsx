"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { formatINR } from "@/lib/queries";

type AdminOrder = {
  id: string;
  order_number: string;
  customer_name: string | null;
  full_name: string | null;
  customer_phone: string | null;
  phone: string | null;
  customer_email: string | null;
  email: string | null;
  address: string | null;
  items: unknown;
  amount: number | null;
  currency: string;
  status: string;
  payment_status: string;
  razorpay_payment_id: string | null;
  created_at: string;
};

const STATUSES = ["payment-pending", "placed", "shipped", "delivered", "cancelled"];

const PAYMENT_BADGE: Record<string, string> = {
  paid: "bg-success/15 text-success",
  failed: "bg-magenta/15 text-danger",
  pending: "bg-gold/25 text-fg",
};

type ItemLike = {
  name?: string;
  slug?: string;
  size?: string;
  quantity?: number;
  qty?: number;
};

function itemsSummary(items: unknown): string {
  if (!Array.isArray(items)) return "—";
  return (items as ItemLike[])
    .map((i) => {
      const label = i.name ?? i.slug ?? "item";
      const q = i.quantity ?? i.qty ?? 1;
      return `${label}${i.size ? ` · ${i.size}` : ""} ×${q}`;
    })
    .join("  ·  ");
}

export default function OrdersBoard() {
  const [rows, setRows] = useState<AdminOrder[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [updating, setUpdating] = useState<string | null>(null);

  async function load() {
    setError(null);
    const { data, error } = await getSupabase()
      .from("orders")
      .select(
        "id, order_number, customer_name, full_name, customer_phone, phone, customer_email, email, address, items, amount, currency, status, payment_status, razorpay_payment_id, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) setError(error.message);
    else setRows(data as AdminOrder[]);
  }

  useEffect(() => {
    void load();
  }, []);

  async function setStatus(o: AdminOrder, status: string) {
    setUpdating(o.id);
    const { error } = await getSupabase()
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", o.id);
    setUpdating(null);
    if (error) setError(error.message);
    else void load();
  }

  const shown = (rows ?? []).filter((o) => filter === "all" || o.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-fg-muted">
          Newest 100 orders. Marking an order <strong>shipped</strong> is also how the WhatsApp bot
          (once connected) notifies the customer.
        </p>
        <button type="button" className="btn-ghost btn-sm ml-auto shrink-0" onClick={load}>
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", ...STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={filter === s ? "chip-on" : "chip-off"}
          >
            {s}
          </button>
        ))}
      </div>

      {error ? (
        <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>
      ) : null}

      {rows === null ? (
        <div className="card h-40 animate-pulse" />
      ) : shown.length === 0 ? (
        <p className="py-8 text-center text-fg-muted">No orders in this view yet.</p>
      ) : (
        <div className="grid gap-3">
          {shown.map((o) => {
            const name = o.customer_name ?? o.full_name ?? "—";
            const phone = o.customer_phone ?? o.phone ?? "";
            const email = o.customer_email ?? o.email ?? "";
            return (
              <div key={o.id} className="card p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <p className="font-display font-semibold">{o.order_number}</p>
                  <span
                    className={`label rounded-full px-3 py-1 ${
                      PAYMENT_BADGE[o.payment_status] ?? "bg-ink/10 text-fg-muted"
                    }`}
                  >
                    {o.payment_status}
                  </span>
                  <span className="text-xs text-fg-muted">
                    {new Date(o.created_at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                  <p className="font-display ml-auto text-lg font-semibold">
                    {o.amount != null ? formatINR(o.amount) : "—"}
                  </p>
                </div>

                <p className="mt-2 text-sm text-fg/80">{itemsSummary(o.items)}</p>

                <div className="mt-3 grid gap-1 text-xs text-fg-muted sm:grid-cols-2">
                  <p>
                    {name}
                    {phone ? ` · ${phone}` : ""}
                    {email ? ` · ${email}` : ""}
                  </p>
                  {o.address ? <p className="truncate">{o.address}</p> : null}
                  {o.razorpay_payment_id ? (
                    <p className="text-fg-faint">Razorpay: {o.razorpay_payment_id}</p>
                  ) : null}
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <label className="label text-fg-muted">Fulfilment</label>
                  <select
                    className="input max-w-48 py-1.5"
                    value={o.status}
                    disabled={updating === o.id}
                    onChange={(e) => void setStatus(o, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {updating === o.id ? (
                    <span className="text-xs text-fg-muted">saving…</span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
