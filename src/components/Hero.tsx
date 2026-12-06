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

  return (
    <section className="relative overflow-hidden bg-bone">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-14 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-2 lg:items-center lg:gap-14 lg:pb-24 lg:pt-20">
        <div>
          <Reveal>
            <p className="label mb-5 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/50 px-4 py-1.5 text-ink/70">
              <span className="h-1.5 w-1.5 rounded-full bg-ember" />
              {c.subtitle ?? "GAMANA"}
            </p>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="display text-[2.9rem] sm:text-6xl lg:text-7xl">{c.title}</h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-5 max-w-md text-base leading-relaxed text-ink/70 sm:text-lg">{c.body}</p>
          </Reveal>
          <Reveal delay={240}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/shop" className="btn-ink">
                Shop the drop
              </Link>
              <Link href="/#story" className="btn-ghost">
                Our story
              </Link>
            </div>
          </Reveal>
          <Reveal delay={320}>
            <p className="font-telugu mt-10 text-sm tracking-[0.35em] text-ink/40">
              {brand.telugu} <span className="font-body ml-3 tracking-normal">{brand.tagline}</span>
            </p>
          </Reveal>
        </div>

        <Reveal delay={120} className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
            <SmartImage
              src={img}
              alt="GAMANA — the Godavari Tee, lavender and sunset ember colourways, shot in a doorway at golden hour"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 560px"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-5 -left-2 rounded-2xl border border-ink/10 bg-bone px-5 py-3 shadow-lg shadow-ink/10 sm:left-6">
            <p className="label text-ink/60">Drop 01</p>
            <p className="font-display text-sm font-semibold">The Godavari Tee</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
