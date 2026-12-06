import SmartImage from "@/components/SmartImage";
import Link from "next/link";
import Reveal from "./Reveal";
import { brand } from "@/lib/brand";
import type { SiteContent } from "@/lib/types";

const FALLBACK: SiteContent = {
  id: "hero",
  section: "hero",
  title: "What grounds you. Moves you.",
  subtitle: "GAMANA — URBAN × CORE",
  body: "Rooted in origin, made to move. Casual streetwear and performance apparel in small batches from Hyderabad. Drop 01 — The Godavari Tee — is here.",
  image_url: "/images/brand/hero-duo-doorway.jpg",
};

export default function Hero({ content }: { content?: SiteContent | null }) {
  const c = content ?? FALLBACK;
  const img = c.image_url || "/images/brand/hero-duo-doorway.jpg";

  // The final period of the headline becomes the ember mark — one loud note.
  const headline = c.title ?? FALLBACK.title ?? "";
  const withMark = headline.endsWith(".") ? headline.slice(0, -1) : headline;

  return (
    <section className="relative overflow-hidden bg-bone">
      {/* Telugu watermark — decorative identity layer */}
      <p
        aria-hidden="true"
        className="font-telugu pointer-events-none absolute -right-8 top-6 hidden select-none text-[11rem] leading-none text-ink/[0.045] lg:block"
        translate="no"
      >
        గమన
      </p>

      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:pb-24 lg:pt-20">
        <div>
          <Reveal>
            <p className="label mb-6 flex items-center gap-3 text-fg-muted">
              <span className="inline-block h-px w-10 bg-ink/30" aria-hidden="true" />
              {c.subtitle ?? "GAMANA"}
            </p>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="display text-[3.4rem] sm:text-7xl lg:text-[5.4rem]">
              {withMark}
              <span className="text-accent">.</span>
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-6 max-w-md text-base leading-relaxed text-fg-muted sm:text-lg">
              {c.body}
            </p>
          </Reveal>
          <Reveal delay={240}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/shop" className="btn-ink">
                Shop the drop
              </Link>
              <Link href="/#story" className="btn-ghost">
                Our story
              </Link>
            </div>
          </Reveal>
          <Reveal delay={320}>
            <p className="font-telugu mt-12 text-sm tracking-[0.35em] text-fg-faint" translate="no">
              {brand.telugu}
              <span className="font-body ml-4 tracking-normal text-fg-muted">
                {brand.tagline}
              </span>
            </p>
          </Reveal>
        </div>

        <Reveal delay={120} className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-bone-deep">
            <SmartImage
              src={img}
              alt="GAMANA — the Godavari Tee, lavender and sunset ember colourways, shot in a doorway at golden hour"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 560px"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-6 left-4 rounded-xl bg-ink px-5 py-3.5 text-fg-inverse sm:left-8">
            <p className="label text-fg-inverse-muted">Drop 01</p>
            <p className="font-display mt-0.5 text-sm font-semibold">The Godavari Tee</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
