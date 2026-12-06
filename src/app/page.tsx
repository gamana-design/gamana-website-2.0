import SmartImage from "@/components/SmartImage";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import ArtBand from "@/components/ArtBand";
import Reveal from "@/components/Reveal";
import { ProductGrid, TeamStrip } from "@/components/ProductGrid";
import { getProductsSafe, getSiteContentSafe, getTeamSafe } from "@/lib/queries";
import type { SiteContent } from "@/lib/types";

export const dynamic = "force-dynamic";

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

export default async function HomePage() {
  const [contentRows, products, team] = await Promise.all([
    getSiteContentSafe(),
    getProductsSafe(),
    getTeamSafe(),
  ]);

  const bySection = (s: string): SiteContent => {
    const row = contentRows?.find((r) => r.section === s);
    if (!row) return FALLBACK[s] ?? FALLBACK.vision;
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

  return (
    <>
      <Hero content={bySection("hero")} />
      <Marquee />

      {/* The drop */}
      <section id="drop" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <p className="label mb-2 text-ember">Drop 01</p>
              <h2 className="display text-4xl sm:text-5xl">The Godavari Tee</h2>
            </div>
            <p className="hidden max-w-xs text-sm text-ink/60 sm:block">
              One graphic, three colourways. Front carries the river at dusk; back carries the ghat
              silhouette in full.
            </p>
          </div>
        </Reveal>
        <ProductGrid initial={products} />
      </section>

      {/* Brand glimpse — vision */}
      <section id="story" className="scroll-mt-20 bg-bone-deep/60 py-16 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
          <Reveal className="order-2 lg:order-1">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
              <SmartImage
                src={vision.image_url ?? FALLBACK.vision.image_url!}
                alt="GAMANA vision"
                fill
                sizes="(max-width: 1024px) 100vw, 540px"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal className="order-1 lg:order-2" delay={100}>
            {vision.subtitle ? <p className="label mb-3 text-ember">{vision.subtitle}</p> : null}
            <h2 className="display text-4xl sm:text-5xl">{vision.title}</h2>
            <p className="mt-6 max-w-lg leading-relaxed text-ink/70">{vision.body}</p>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-ink/10 pt-6">
              {[
                ["URBAN", "Everyday street"],
                ["CORE", "The session"],
                ["2 lines", "1 mindset"],
              ].map(([big, small]) => (
                <div key={big}>
                  <p className="font-display text-xl font-semibold sm:text-2xl">{big}</p>
                  <p className="label mt-1 text-ink/50">{small}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Brand glimpse — founder */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            {owner.subtitle ? <p className="label mb-3 text-ember">{owner.subtitle}</p> : null}
            <h2 className="display text-4xl sm:text-5xl">{owner.title}</h2>
            <p className="mt-6 max-w-lg leading-relaxed text-ink/70">{owner.body}</p>
          </Reveal>
          <Reveal delay={120}>
            <div className="relative aspect-square overflow-hidden rounded-3xl border border-ink/10">
              <SmartImage
                src={owner.image_url ?? FALLBACK.owner.image_url!}
                alt="GAMANA identity"
                fill
                sizes="(max-width: 1024px) 100vw, 540px"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Brand glimpse — team */}
      <section className="bg-bone-deep/60 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <p className="label mb-2 text-ember">The people</p>
            <h2 className="display mb-10 text-4xl sm:text-5xl">Who moves with us</h2>
          </Reveal>
          <TeamStrip initial={team} />
        </div>
      </section>

      <ArtBand />
    </>
  );
}
