"use client";

import { useMemo, useState } from "react";
import SmartImage from "@/components/SmartImage";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { formatINR, priceOf } from "@/lib/queries";
import type { Product } from "@/lib/types";

/**
 * Listing card — per the product brief, the listing itself carries both
 * "Add to cart" and "Buy Now" alongside a size selector.
 */
export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const price = priceOf(product);
  const sizes = useMemo(() => product.sizes ?? [], [product.sizes]);
  const [size, setSize] = useState<string | null>(sizes.includes("M") ? "M" : (sizes[0] ?? null));
  const soldOut = product.quantity <= 0;

  const line = () => ({
    slug: product.slug,
    name: product.name,
    price,
    image: product.image_url,
    size,
    qty: 1,
  });

  return (
    <article className="card group flex h-full flex-col overflow-hidden">
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-[4/5] overflow-hidden bg-bone-deep"
        aria-label={`View ${product.name}`}
      >
        {product.image_url ? (
          <SmartImage
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
            className="object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-ink/30">GAMANA</div>
        )}
        {soldOut ? (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/60">
            <span className="label rounded-full bg-bone px-4 py-2">Sold out</span>
          </div>
        ) : product.quantity <= 3 ? (
          <span className="label absolute left-3 top-3 rounded-full bg-ember px-3 py-1 text-bone">
            Only {product.quantity} left
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/product/${product.slug}`} className="font-display text-base font-semibold leading-snug hover:underline">
            {product.name}
          </Link>
          <p className="font-display shrink-0 text-base font-semibold">{formatINR(price)}</p>
        </div>

        {sizes.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={size === s ? "chip-on" : "chip-off"}
                aria-pressed={size === s}
              >
                {s}
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-4 flex flex-1 items-end gap-2">
          <button
            type="button"
            disabled={soldOut}
            className="btn-ink btn-sm flex-1"
            onClick={() => addItem(line())}
          >
            Add to cart
          </button>
          <button
            type="button"
            disabled={soldOut}
            className="btn-ember btn-sm flex-1"
            onClick={() => {
              addItem(line());
              router.push("/checkout");
            }}
          >
            Buy now
          </button>
        </div>
      </div>
    </article>
  );
}
