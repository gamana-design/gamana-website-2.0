import SmartImage from "@/components/SmartImage";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import ArtBand from "@/components/ArtBand";
import Reveal from "@/components/Reveal";
import { ProductGrid, TeamStrip } from "@/components/ProductGrid";
import { getProductsSafe, getSiteContentSafe, getTeamSafe } from "@/lib/queries";
import type { SiteContent } from "@/lib/types";

export const revalidate = 10; // ISR — cached at the edge, fresh within 10s of an admin edit

const FALLBACK: Record<string, SiteContent> = {
  hero: {
    id: "hero",
    section: "hero",
    title: "What grounds you. Moves you.",
    subtitle: "GAMANA — URBAN × CORE",
    body: "Rooted in origin, made to move. Casual streetwear and performance apparel in small batches from Hyderabad. Drop 01 — The Godavari Tee — is here.",
    image_url: "/images/brand/hero-duo-doorway.jpg",
  },
  vision: {
    id: "vision",
    section: "vision",
    title: "Rooted in origin, made to move.",
    subtitle: "Our vision",
    body: "GAMANA is a contemporary apparel brand built around movement, discipline, and personal style. Bringing together URBAN and CORE, we blend everyday fashion with performance-inspired design — versatile pieces that move effortlessly across every part of life. Our culture is part of our identity, not a design trend. Quality over shortcuts, always.",
    image_url: "/images/brand/vision-lavender-doorway.jpg",
  },
  owner: {
    id: "owner",
    section: "owner",
    title: "From the founder",
    subtitle: "Sri Sai Shivani Kaligotla — Founder",
    body: "GAMANA began with a simple belief: what you wear should carry where you come from — and keep up with where you're going. We started in Hyderabad in 2026 with two lines, URBAN and CORE, and one mindset: from gym to street, without changing who you are. Every piece is made in small batches, tested for fit, print and finishing, and designed to move with you.",
    image_url: "/images/brand/logo-lockup.jpg",
  },
};

function SectionHead({ num, title }: { num: string; title: string }) {
  return (
    <Reveal>
      <div className="section-head mb-10">
        <span className="section-num">{num}</span>
        <h2 className="display text-4xl sm:text-5xl">{title}</h2>
      </div>
    </Reveal>
  );
}

export default async function HomePage() {
  const [contentRows, products, team] = await Promise.all([
    getSiteContentSafe(),
    getProductsSafe(),
    getTeamSafe(),
  ]);

  const bySection = (s: string): SiteContent => {
    const row = contentRows?.find((r) => r.section === s);
    if (!row) return FALLBACK[s] ?? FALLBACK.hero;
    return {
      ...row,
      title: row.title ?? FALLBACK[s]?.title ?? null,
      subtitle: row.subtitle ?? FALLBACK[s]?.subtitle ?? null,
      body: row.body ?? FALLBACK[s]?.body ?? null,
      image_url: row.image_url ?? FALLBACK[s]?.image_url ?? null,
    };
  };

  const vision = bySection("vision");
  const owner = bySection("owner");

  // Lowest live price — powers the "From ₹" promo chip in the hero.
  const priceFrom =
    products && products.length > 0
      ? Math.min(...products.map((p) => (typeof p.price === "string" ? parseFloat(p.price) : p.price)))
      : null;

  return (
    <>
      <Hero content={bySection("hero")} priceFrom={priceFrom} />
      <Marquee />

      {/* 01 — The Drop */}
      <section id="drop" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
        <SectionHead num="01" title="The Drop" />
        <Reveal>
          <p className="-mt-6 mb-10 max-w-md text-sm leading-relaxed text-fg-muted">
            One graphic, three colourways. The front carries the river at dusk; the back carries the
            ghat silhouette in full.
          </p>
        </Reveal>
        <ProductGrid initial={products} />
      </section>

      {/* 02 — Vision */}
      <section id="story" className="scroll-mt-24 bg-page-deep/60 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHead num="02" title="Vision" />
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal className="order-2 lg:order-1">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-page-deep">
                <SmartImage
                  src={vision.image_url ?? FALLBACK.vision.image_url!}
                  alt="GAMANA vision — the lavender Godavari Tee in a weathered doorway"
                  fill
                  sizes="(max-width: 1024px) 100vw, 540px"
                  className="object-cover"
                />
              </div>
            </Reveal>
            <Reveal className="order-1 lg:order-2" delay={100}>
              {vision.subtitle ? (
                <p className="label mb-4 text-accent-strong">{vision.subtitle}</p>
              ) : null}
              <h3 className="display text-3xl sm:text-4xl">{vision.title}</h3>
              <p className="mt-6 max-w-lg leading-relaxed text-fg-muted">{vision.body}</p>
              <div className="mt-9 grid grid-cols-3 gap-4 border-t border-line pt-6">
                {[
                  ["URBAN", "Everyday street"],
                  ["CORE", "The session"],
                  ["2 lines", "1 mindset"],
                ].map(([big, small]) => (
                  <div key={big}>
                    <p className="font-display text-xl font-semibold sm:text-2xl">{big}</p>
                    <p className="label mt-1.5 text-fg-faint">{small}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 03 — Founder */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHead num="03" title="Founder" />
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            {owner.subtitle ? (
              <p className="label mb-4 text-accent-strong">{owner.subtitle}</p>
            ) : null}
            <h3 className="display text-3xl sm:text-4xl">{owner.title}</h3>
            <blockquote className="mt-7 border-l-2 border-accent pl-6">
              <p className="max-w-lg leading-relaxed text-fg-muted">{owner.body}</p>
            </blockquote>
          </Reveal>
          <Reveal delay={120}>
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-page-deep">
              <SmartImage
                src={owner.image_url ?? FALLBACK.owner.image_url!}
                alt="GAMANA identity — runner glyph and tagline"
                fill
                sizes="(max-width: 1024px) 100vw, 540px"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 04 — People */}
      <section className="bg-page-deep/60 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHead num="04" title="People" />
          <TeamStrip initial={team} />
        </div>
      </section>

      <ArtBand />
    </>
  );
}
