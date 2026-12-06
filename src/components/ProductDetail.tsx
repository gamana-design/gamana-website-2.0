"use client";

import { useEffect, useMemo, useState } from "react";
import SmartImage from "@/components/SmartImage";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { formatINR, getProduct, priceOf } from "@/lib/queries";
import { FALLBACK_PRODUCTS } from "@/lib/fallback-data";
import type { Product } from "@/lib/types";

export default function ProductDetail({
  slug,
  initial,
}: {
  slug: string;
  initial: Product | null;
}) {
  const { addItem } = useCart();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(initial);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (initial) return;
    let alive = true;
    getProduct(slug)
      .then((p) => {
        if (!alive) return;
        if (p) setProduct(p);
        else setMissing(true);
      })
      .catch(() => {
        if (!alive) return;
        const fb = FALLBACK_PRODUCTS.find((p) => p.slug === slug);
        if (fb) setProduct(fb);
        else setMissing(true);
      });
    return () => {
      alive = false;
    };
  }, [slug, initial]);

  if (missing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <h1 className="display text-3xl">This piece is not available</h1>
        <p className="mt-3 text-fg-muted">It may have sold out or moved to the archive.</p>
        <Link href="/shop" className="btn-ink mt-8">
          Back to shop
        </Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl animate-pulse px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-[4/5] rounded-2xl bg-fg/10" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 rounded bg-fg/10" />
            <div className="h-5 w-1/3 rounded bg-fg/10" />
            <div className="h-28 rounded bg-fg/10" />
          </div>
        </div>
      </div>
    );
  }

  return <ProductDetailInner product={product} addItem={addItem} router={router} />;
}

function ProductDetailInner({
  product,
  addItem,
  router,
}: {
  product: Product;
  addItem: ReturnType<typeof useCart>["addItem"];
  router: ReturnType<typeof useRouter>;
}) {
  const price = priceOf(product);
  const images = useMemo(
    () => [product.image_url, ...(product.gallery ?? [])].filter((x): x is string => !!x),
    [product.image_url, product.gallery]
  );
  const [active, setActive] = useState(0);
  const sizes = product.sizes ?? [];
  const [size, setSize] = useState<string | null>(sizes.includes("M") ? "M" : (sizes[0] ?? null));
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const soldOut = product.quantity <= 0;
  const maxQty = Math.max(1, Math.min(99, product.quantity));

  const line = () => ({
    slug: product.slug,
    name: product.name,
    price,
    image: product.image_url,
    size,
    qty,
  });

  const guardSize = () => {
    if (sizes.length > 0 && !size) {
      setSizeError(true);
      return false;
    }
    return true;
  };

  const paragraphs = (product.description ?? "")
    .split(/\n{2,}|\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-32 pt-8 sm:px-6 sm:pt-12 lg:pb-20">
      <nav className="mb-6 text-sm text-fg-muted" aria-label="Breadcrumb">
        <Link href="/shop" className="hover:text-fg">
          Shop
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <span className="text-fg">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-page-deep">
            {images[active] ? (
              <SmartImage
                src={images[active]}
                alt={`${product.name} — view ${active + 1}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 600px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-fg-faint">GAMANA</div>
            )}
            {soldOut ? (
              <div className="absolute inset-0 flex items-center justify-center bg-ink/60">
                <span className="label rounded-full bg-bone px-4 py-2 text-ink">Sold out</span>
              </div>
            ) : null}
          </div>
          {images.length > 1 ? (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {images.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`relative aspect-square min-h-11 overflow-hidden rounded-xl border-2 transition-[border-color,opacity] ${
                    active === i ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                  aria-label={`View image ${i + 1} of ${images.length}`}
                  aria-pressed={active === i}
                >
                  <SmartImage src={src} alt="" fill sizes="120px" className="object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Details */}
        <div className="lg:pt-2">
          <h1 className="display text-3xl sm:text-4xl">{product.name}</h1>
          <p className="num font-display mt-3 text-2xl font-semibold">{formatINR(price)}</p>

          {/* stock */}
          <p className="mt-3 text-sm" aria-live="polite">
            {soldOut ? (
              <span className="font-medium text-danger">Sold out</span>
            ) : product.quantity <= 3 ? (
              <span className="font-medium text-accent-strong">
                Only {product.quantity} left — small batch
              </span>
            ) : (
              <span className="text-fg-muted">In stock · ships in 2–4 days across India</span>
            )}
          </p>

          {/* sizes */}
          {sizes.length > 0 ? (
            <div className="mt-7">
              <div className="mb-2 flex items-center justify-between">
                <p className="label text-fg-muted">Select size</p>
                {sizeError ? (
                  <p className="text-xs font-medium text-danger">Choose a size first</p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSize(s);
                      setSizeError(false);
                    }}
                    className={size === s ? "chip-on" : "chip-off"}
                    aria-pressed={size === s}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* quantity */}
          <div className="mt-6">
            <p className="label mb-2 text-fg-muted">Quantity</p>
            <div className="inline-flex min-h-11 items-center rounded-full border border-line">
              <button
                type="button"
                className="h-11 w-11 text-lg leading-none transition-colors hover:text-accent-strong disabled:opacity-30"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="num min-w-8 text-center text-sm font-semibold" aria-live="polite">
                {qty}
              </span>
              <button
                type="button"
                className="h-11 w-11 text-lg leading-none transition-colors hover:text-accent-strong disabled:opacity-30"
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                disabled={qty >= maxQty}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          {/* actions — desktop/tablet inline; a sticky bar covers mobile below */}
          <div className="mt-8 hidden gap-3 sm:flex">
            <button
              type="button"
              disabled={soldOut}
              className="btn-ink flex-1"
              onClick={() => {
                if (guardSize()) addItem(line());
              }}
            >
              Add to cart
            </button>
            <button
              type="button"
              disabled={soldOut}
              className="btn-ember flex-1"
              onClick={() => {
                if (guardSize()) {
                  addItem(line());
                  router.push("/checkout");
                }
              }}
            >
              Buy now
            </button>
          </div>

          <p className="mt-4 text-xs text-fg-muted">
            Prepaid via Razorpay — UPI, cards, netbanking and wallets.
          </p>

          {/* description */}
          {paragraphs.length > 0 ? (
            <div className="mt-9 border-t border-line pt-7">
              <p className="label mb-4 text-fg-muted">Details</p>
              <div className="space-y-3.5 text-sm leading-relaxed text-fg-muted">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* sticky mobile buy bar — primary actions always reachable one-thumb */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-page/95 backdrop-blur-md sm:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 pt-3">
          {soldOut ? (
            <p className="font-display flex-1 text-sm font-semibold text-danger">
              Sold out — check back for the next drop
            </p>
          ) : (
            <>
              <button
                type="button"
                className="btn-ink flex-1"
                onClick={() => {
                  if (guardSize()) addItem(line());
                }}
              >
                Add to cart
              </button>
              <button
                type="button"
                className="btn-ember flex-1"
                onClick={() => {
                  if (guardSize()) {
                    addItem(line());
                    router.push("/checkout");
                  }
                }}
              >
                Buy now · {formatINR(price * qty)}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
