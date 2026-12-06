import SmartImage from "@/components/SmartImage";
import Link from "next/link";
import Reveal from "./Reveal";
import { brand } from "@/lib/brand";
import { formatINR } from "@/lib/queries";
import type { SiteContent } from "@/lib/types";

const FALLBACK: SiteContent = {
  id: "hero",
  section: "hero",
  title: "What grounds you. Moves you.",
  subtitle: "GAMANA — URBAN × CORE",
  body: "Rooted in origin, made to move. Casual streetwear and performance apparel in small batches from Hyderabad. Drop 01 — The Godavari Tee — is here.",
  image_url: "/images/brand/hero-duo-doorway.jpg",
};

/**
 * Full-bleed promotional hero for the current drop.
 * Edge-to-edge imagery, ink gradient for legibility, drop badge, live "from" price,
 * and the two primary CTAs. Text lives in the ink zone (16.8:1); ember is the one
 * loud note (spec: never more than one loud accent per view).
 */
export default function Hero({
  content,
  priceFrom,
}: {
  content?: SiteContent | null;
  priceFrom?: number | null;
}) {
  const c = content ?? FALLBACK;
  const img = c.image_url || "/images/brand/hero-duo-doorway.jpg";

  // The final period of the headline becomes the ember mark.
  const headline = c.title ?? FALLBACK.title ?? "";
  const withMark = headline.endsWith(".") ? headline.slice(0, -1) : headline;

  return (
    <section className="relative isolate w-full overflow-hidden bg-ink" aria-label="Drop 01 — The Godavari Tee, live now">
      {/* Full-bleed campaign image */}
      <div className="absolute inset-0">
        <SmartImage
          src={img}
          alt="GAMANA Drop 01 — the Godavari Tee in Lavender Dusk and Sunset Ember, shot in a doorway at golden hour"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-[center_28%]"
        />
        {/* Legibility gradients — bottom ink zone carries all text */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/5"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/70 to-transparent"
        />
      </div>

      {/* Promo content — anchored to the bottom of the frame */}
      <div className="relative mx-auto flex min-h-[88svh] w-full max-w-6xl flex-col justify-end px-4 pb-16 pt-44 sm:px-6 sm:pb-20">
        <Reveal>
          <p className="label inline-flex items-center gap-2.5 rounded-full border border-bone/25 bg-ink/45 px-4 py-2.5 text-fg-inverse backdrop-blur-sm">
            <span className="drop-dot relative flex h-2 w-2" aria-hidden="true">
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            Drop 01 · The Godavari Tee — live now
          </p>
        </Reveal>

        <Reveal delay={80}>
          <h1 className="display mt-6 max-w-4xl text-[3.4rem] text-fg-inverse sm:text-7xl lg:text-[6.2rem]">
            {withMark}
            <span className="text-accent">.</span>
          </h1>
        </Reveal>

        <Reveal delay={160}>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-fg-inverse/85 sm:text-lg">
            {c.body}
          </p>
        </Reveal>

        <Reveal delay={240}>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/shop" className="btn-ember">
              Shop the drop
            </Link>
            <Link
              href="/#story"
              className="btn border border-bone/40 text-fg-inverse hover:bg-bone hover:text-fg"
            >
              Our story
            </Link>
            {priceFrom != null && priceFrom > 0 ? (
              <span className="num inline-flex min-h-11 items-center rounded-full bg-bone px-4 text-sm font-semibold text-fg">
                From {formatINR(priceFrom)} · Free shipping
              </span>
            ) : null}
          </div>
        </Reveal>

        <Reveal delay={320}>
          <p className="mt-10 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-fg-inverse-muted">
            <span className="font-telugu tracking-[0.35em]" translate="no">
              {brand.telugu}
            </span>
            <span>{c.subtitle ?? "GAMANA — URBAN × CORE"}</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
