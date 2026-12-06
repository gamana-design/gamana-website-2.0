import type { Metadata } from "next";
import { ProductGrid } from "@/components/ProductGrid";
import Reveal from "@/components/Reveal";
import Marquee from "@/components/Marquee";
import { getProductsSafe } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop GAMANA — URBAN × CORE. Everyday essentials and performance-inspired design, made to move.",
};

export default async function ShopPage() {
  const products = await getProductsSafe();

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-8 pt-14 sm:px-6 sm:pt-20">
        <Reveal>
          <p className="label mb-2 text-ember">URBAN × CORE</p>
          <h1 className="display text-4xl sm:text-6xl">Shop GAMANA</h1>
          <p className="mt-4 max-w-lg text-ink/70">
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
