"use client";

import { useRef, useState } from "react";
import SmartImage from "@/components/SmartImage";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { edgeUrl, formatINR } from "@/lib/queries";
import type { CheckoutSession, OrderStatusResponse } from "@/lib/types";

type Customer = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
};

const EMPTY: Customer = { name: "", phone: "", email: "", address: "", city: "", state: "", zip: "" };

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutClient() {
  const { items, total, setQty, removeItem, clearBag, ready } = useCart();
  const [customer, setCustomer] = useState<Customer>(EMPTY);
  const [errors, setErrors] = useState<Partial<Customer>>({});
  const [phase, setPhase] = useState<"review" | "paying" | "done">("review");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [paidDone, setPaidDone] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [orderStatus, setOrderStatus] = useState<OrderStatusResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const set = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setCustomer((c) => ({ ...c, [k]: e.target.value }));

  function validate(): boolean {
    const e: Partial<Customer> = {};
    if (!customer.name.trim()) e.name = "Enter your full name";
    if (!/^[+\d][\d\s-]{8,15}$/.test(customer.phone.trim()))
      e.phone = "Enter a valid phone number";
    if (!/^\S+@\S+\.\S+$/.test(customer.email.trim())) e.email = "Enter a valid email";
    if (!customer.address.trim()) e.address = "Enter your street address";
    if (!customer.city.trim()) e.city = "Enter your city";
    if (!customer.state.trim()) e.state = "Enter your state";
    if (!/^\d{5,6}$/.test(customer.zip.trim())) e.zip = "Enter a 5–6 digit PIN";
    setErrors(e);
    if (Object.keys(e).length > 0) {
      // focus the first field with an error (WIG: focus first error on submit)
      const first = Object.keys(e)[0];
      formRef.current
        ?.querySelector<HTMLInputElement>(`#co-${first}`)
        ?.focus();
      return false;
    }
    return true;
  }

  async function pollStatus(order: string, paymentId: string | null = null): Promise<void> {
    for (let i = 0; i < 12; i++) {
      await new Promise((r) => setTimeout(r, 2200));
      try {
        const res = await fetch(`${edgeUrl("order-status")}?order=${encodeURIComponent(order)}`);
        if (res.ok) {
          const data = (await res.json()) as OrderStatusResponse;
          setOrderStatus(data);
          if (data.payment_status === "paid") {
            setPaidDone(true);
            setStatusMsg(
              `Payment confirmed.${paymentId ? ` Payment ID ${paymentId}.` : ""} Your order is placed.`
            );
            return;
          }
          if (data.payment_status === "failed") {
            setPaidDone(true);
            setStatusMsg("The payment did not go through. No amount was captured.");
            return;
          }
        }
      } catch {
        /* keep polling */
      }
    }
    setPaidDone(true);
    setStatusMsg(
      "Payment received on our side — the studio is confirming it. Use order tracking below in a minute."
    );
  }

  async function pay() {
    setErrorMsg(null);
    if (!validate()) return;
    setPhase("paying");
    try {
      const res = await fetch(edgeUrl("create-checkout"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ slug: i.slug, quantity: i.qty, size: i.size })),
          customer: {
            name: customer.name.trim(),
            phone: customer.phone.trim(),
            email: customer.email.trim(),
            address: customer.address.trim(),
            city: customer.city.trim(),
            state: customer.state.trim(),
            zip: customer.zip.trim(),
          },
        }),
      });
      const payload: unknown = await res.json();
      if (!res.ok) {
        const message =
          typeof payload === "object" && payload && "error" in payload
            ? String((payload as { error: unknown }).error)
            : "Could not start the checkout. Please try again.";
        throw new Error(message);
      }
      const session = payload as CheckoutSession;

      const ok = await loadRazorpayScript();
      if (!ok || !window.Razorpay) throw new Error("Could not load Razorpay. Check your connection.");

      setOrderNumber(session.order_number);
      const rzp = new window.Razorpay({
        key: session.key_id,
        amount: session.amount,
        currency: session.currency,
        order_id: session.razorpay_order_id,
        name: "GAMANA",
        description: `Order ${session.order_number}`,
        image: `${window.location.origin}/images/brand/logo-glyph.png`,
        prefill: {
          name: customer.name.trim(),
          email: customer.email.trim(),
          contact: customer.phone.trim(),
        },
        theme: { color: "#0B0B10" },
        handler: (response: unknown) => {
          const r = response as { razorpay_payment_id?: string };
          clearBag();
          setPhase("done");
          setStatusMsg("Payment received — confirming with the studio…");
          void pollStatus(session.order_number, r.razorpay_payment_id ?? null);
        },
        modal: {
          ondismiss: () => {
            setPhase("review");
            setErrorMsg("Payment window closed before completing. Your bag is saved.");
          },
        },
      });
      rzp.open();
    } catch (err) {
      setPhase("review");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  /* ---------- success screen ---------- */
  if (phase === "done") {
    const confirmed =
      orderStatus?.payment_status === "paid" || (paidDone && !!statusMsg?.includes("confirmed"));
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-strong text-fg-inverse">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h1 className="display mt-6 text-4xl">{confirmed ? "Order placed" : "Almost there"}</h1>
        {orderNumber ? (
          <p className="num mt-4 text-lg">
            Order <span className="font-display font-semibold">{orderNumber}</span>
          </p>
        ) : null}
        {statusMsg ? (
          <p className="mt-3 text-fg-muted" role="status">
            {statusMsg}
          </p>
        ) : null}
        <p className="mx-auto mt-6 max-w-md text-sm text-fg-muted">
          The studio has been notified. We&apos;ll reach out on WhatsApp or email when your piece
          ships. Keep your order number handy — you can check status anytime.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {orderNumber ? (
            <Link href={`/track?order=${encodeURIComponent(orderNumber)}`} className="btn-ink">
              Track this order
            </Link>
          ) : null}
          <Link href="/shop" className="btn-ghost">
            Keep shopping
          </Link>
        </div>
      </div>
    );
  }

  /* ---------- empty bag ---------- */
  if (ready && items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <h1 className="display text-4xl">Your bag is empty</h1>
        <p className="mt-3 text-fg-muted">The Godavari Tee is waiting.</p>
        <Link href="/shop" className="btn-ink mt-8">
          Shop the drop
        </Link>
      </div>
    );
  }

  /* ---------- bag + customer + pay ---------- */
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6">
      <h1 className="display text-4xl sm:text-5xl">Your bag</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        {/* left — bag + details */}
        <div className="space-y-10">
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {items.map((i) => (
              <li key={`${i.slug}-${i.size ?? "os"}`} className="flex gap-4 p-4">
                <Link
                  href={`/product/${i.slug}`}
                  className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-page-deep"
                >
                  {i.image ? (
                    <SmartImage src={i.image} alt={i.name} fill sizes="80px" className="object-cover" />
                  ) : null}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/product/${i.slug}`}
                        className="font-display font-semibold hover:underline"
                      >
                        {i.name}
                      </Link>
                      {i.size ? <p className="mt-0.5 text-sm text-fg-muted">Size {i.size}</p> : null}
                    </div>
                    <p className="num font-display shrink-0 font-semibold">
                      {formatINR(i.price * i.qty)}
                    </p>
                  </div>
                  <div className="mt-auto flex items-center gap-3 pt-2">
                    <div className="inline-flex min-h-9 items-center rounded-full border border-line text-sm">
                      <button
                        type="button"
                        className="h-9 w-9 leading-none transition-colors hover:text-accent-strong"
                        onClick={() => setQty(i.slug, i.size, i.qty - 1)}
                        aria-label={`Decrease quantity of ${i.name}`}
                      >
                        −
                      </button>
                      <span className="num min-w-6 text-center font-semibold" aria-live="polite">
                        {i.qty}
                      </span>
                      <button
                        type="button"
                        className="h-9 w-9 leading-none transition-colors hover:text-accent-strong"
                        onClick={() => setQty(i.slug, i.size, i.qty + 1)}
                        aria-label={`Increase quantity of ${i.name}`}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="text-xs text-fg-muted underline underline-offset-2 transition-colors hover:text-danger"
                      onClick={() => removeItem(i.slug, i.size)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <section ref={formRef}>
            <h2 className="display text-2xl">Delivery details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="input-label" htmlFor="co-name">
                  Full name
                </label>
                <input
                  id="co-name"
                  name="name"
                  className="input"
                  value={customer.name}
                  onChange={set("name")}
                  placeholder="Your name…"
                  autoComplete="name"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "co-name-error" : undefined}
                />
                {errors.name ? (
                  <p id="co-name-error" className="mt-1 text-xs text-danger">
                    {errors.name}
                  </p>
                ) : null}
              </div>
              <div>
                <label className="input-label" htmlFor="co-phone">
                  Phone (WhatsApp preferred)
                </label>
                <input
                  id="co-phone"
                  name="phone"
                  className="input"
                  value={customer.phone}
                  onChange={set("phone")}
                  placeholder="98765 43210…"
                  inputMode="tel"
                  autoComplete="tel"
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "co-phone-error" : undefined}
                />
                {errors.phone ? (
                  <p id="co-phone-error" className="mt-1 text-xs text-danger">
                    {errors.phone}
                  </p>
                ) : null}
              </div>
              <div>
                <label className="input-label" htmlFor="co-email">
                  Email
                </label>
                <input
                  id="co-email"
                  name="email"
                  type="email"
                  spellCheck={false}
                  className="input"
                  value={customer.email}
                  onChange={set("email")}
                  placeholder="you@example.com…"
                  inputMode="email"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "co-email-error" : undefined}
                />
                {errors.email ? (
                  <p id="co-email-error" className="mt-1 text-xs text-danger">
                    {errors.email}
                  </p>
                ) : null}
              </div>
              <div className="sm:col-span-2">
                <label className="input-label" htmlFor="co-address">
                  Address
                </label>
                <input
                  id="co-address"
                  name="address"
                  className="input"
                  value={customer.address}
                  onChange={set("address")}
                  placeholder="House / street / area…"
                  autoComplete="street-address"
                  aria-invalid={!!errors.address}
                  aria-describedby={errors.address ? "co-address-error" : undefined}
                />
                {errors.address ? (
                  <p id="co-address-error" className="mt-1 text-xs text-danger">
                    {errors.address}
                  </p>
                ) : null}
              </div>
              <div>
                <label className="input-label" htmlFor="co-city">
                  City
                </label>
                <input
                  id="co-city"
                  name="city"
                  className="input"
                  value={customer.city}
                  onChange={set("city")}
                  placeholder="Hyderabad…"
                  autoComplete="address-level2"
                  aria-invalid={!!errors.city}
                  aria-describedby={errors.city ? "co-city-error" : undefined}
                />
                {errors.city ? (
                  <p id="co-city-error" className="mt-1 text-xs text-danger">
                    {errors.city}
                  </p>
                ) : null}
              </div>
              <div>
                <label className="input-label" htmlFor="co-state">
                  State
                </label>
                <input
                  id="co-state"
                  name="state"
                  className="input"
                  value={customer.state}
                  onChange={set("state")}
                  placeholder="Telangana…"
                  autoComplete="address-level1"
                  aria-invalid={!!errors.state}
                  aria-describedby={errors.state ? "co-state-error" : undefined}
                />
                {errors.state ? (
                  <p id="co-state-error" className="mt-1 text-xs text-danger">
                    {errors.state}
                  </p>
                ) : null}
              </div>
              <div>
                <label className="input-label" htmlFor="co-zip">
                  PIN code
                </label>
                <input
                  id="co-zip"
                  name="zip"
                  className="input"
                  value={customer.zip}
                  onChange={set("zip")}
                  placeholder="500001…"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  aria-invalid={!!errors.zip}
                  aria-describedby={errors.zip ? "co-zip-error" : undefined}
                />
                {errors.zip ? (
                  <p id="co-zip-error" className="mt-1 text-xs text-danger">
                    {errors.zip}
                  </p>
                ) : null}
              </div>
            </div>
          </section>
        </div>

        {/* right — summary */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold">Summary</h2>
            <dl className="num mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-fg-muted">Subtotal</dt>
                <dd>{formatINR(total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-fg-muted">Shipping</dt>
                <dd>Free</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatINR(total)}</dd>
              </div>
            </dl>
            {errorMsg ? (
              <p
                className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger"
                role="alert"
              >
                {errorMsg}
              </p>
            ) : null}
            <button
              type="button"
              onClick={pay}
              disabled={phase === "paying" || items.length === 0}
              className="btn-ember mt-5 w-full"
            >
              {phase === "paying" ? "Opening Razorpay…" : `Pay ${formatINR(total)}`}
            </button>
            <p className="mt-3 text-center text-xs text-fg-muted">
              Secure payment via Razorpay · UPI, cards, netbanking, wallets
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
