import type { Metadata } from "next";
import { ProductGrid } from "@/components/ProductGrid";
import Reveal from "@/components/Reveal";
import Marquee from "@/components/Marquee";
import { getProductsSafe } from "@/lib/queries";

export const revalidate = 10; // ISR — cached at the edge, fresh within 10s of an admin edit

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Shop GAMANA — URBAN × CORE. Everyday essentials and performance-inspired design, made to move.",
};

export default async function ShopPage() {
  const products = await getProductsSafe();

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
        <Reveal>
          <p className="label mb-6 flex items-center gap-3 text-fg-muted">
            <span className="inline-block h-px w-10 bg-fg/30" aria-hidden="true" />
            URBAN × CORE
          </p>
          <h1 className="display text-5xl sm:text-7xl">Shop</h1>
          <p className="mt-5 max-w-lg leading-relaxed text-fg-muted">
            Everyday essentials, designed to move with you. Made in small batches — when a size is
            gone, it is gone.
          </p>
        </Reveal>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <ProductGrid initial={products} />
      </section>
      <Marquee />
    </>
  );
}
