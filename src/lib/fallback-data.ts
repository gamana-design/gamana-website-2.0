import type { Product, SiteContent, TeamMember } from "./types";

/**
 * Build-time snapshot of the live Supabase rows (synced 2026-12-06).
 * Used ONLY when the database is unreachable (e.g. preview environments
 * without egress, or a transient outage) so the site degrades to a full,
 * populated page instead of skeletons. Production reads live data.
 */
export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "17ed9658-9375-49ea-a74a-2fd613c9d316",
    name: "Godavari Tee — Lavender Dusk",
    slug: "godavari-tee-lavender",
    description:
      "Lavender Dusk is the Godavari graphic in its quiet register. The sky reads violet and rose, the birds are still there, and the back carries the bridge silhouette in full. Same 240 GSM combed cotton, same boxy body, same drop — a colourway rather than a rerun.",
    price: "1499.00",
    image_url: "/images/brand/godavari-lavender-front.jpg",
    gallery: [
      "/images/brand/godavari-lavender-front.jpg",
      "/images/brand/godavari-lavender-back.jpg",
      "/images/brand/model-lavender-front.jpg",
      "/images/brand/model-lavender-back.jpg",
      "/images/brand/godavari-lavender-detail.jpg",
    ],
    quantity: 10,
    sizes: ["S", "M", "L", "XL", "XXL"],
    is_active: true,
  },
  {
    id: "fallback-godavari-tee-orange",
    name: "Godavari Tee — Sunset Ember",
    slug: "godavari-tee-orange",
    description:
      "Sunset Ember is the Godavari graphic at full burn — the river at dusk in ember and gold, birds mid-flight, the runner glyph at the chest. The back carries the ghat silhouette in full. 240 GSM combed cotton, boxy body, drop shoulder — made for the everyday, printed to last.",
    price: "1499.00",
    image_url: "/images/brand/godavari-orange-front.jpg",
    gallery: [
      "/images/brand/godavari-orange-front.jpg",
      "/images/brand/godavari-orange-back.jpg",
      "/images/brand/model-orange-front.jpg",
      "/images/brand/model-orange-back.jpg",
      "/images/brand/godavari-orange-detail.jpg",
    ],
    quantity: 10,
    sizes: ["S", "M", "L", "XL", "XXL"],
    is_active: true,
  },
  {
    id: "fallback-everyday-oversized-tee-bone",
    name: "Everyday Oversized Tee — Bone",
    slug: "everyday-oversized-tee-bone",
    description:
      "The everyday essential. Soft, breathable cotton with a relaxed oversized cut and a clean folded neckline — the piece you reach for without thinking. From gym to street, without changing who you are.",
    price: "1199.00",
    image_url: "/images/brand/core-cream-front.jpg",
    gallery: [
      "/images/brand/core-cream-front.jpg",
      "/images/brand/core-cream-back.jpg",
      "/images/brand/core-cream-model-front.jpg",
      "/images/brand/core-cream-back-detail.jpg",
    ],
    quantity: 10,
    sizes: ["S", "M", "L", "XL"],
    is_active: true,
  },
];

export const FALLBACK_SITE_CONTENT: SiteContent[] = [
  {
    id: "fallback-hero",
    section: "hero",
    title: "What grounds you. Moves you.",
    subtitle: "GAMANA — URBAN × CORE",
    body: "Rooted in origin, made to move. Casual streetwear and performance apparel in small batches from Hyderabad. Drop 01 — The Godavari Tee — is here.",
    image_url: "/images/brand/hero-duo-doorway.jpg",
  },
  {
    id: "fallback-vision",
    section: "vision",
    title: "Rooted in origin, made to move.",
    subtitle: "Our vision",
    body: "GAMANA is a contemporary apparel brand built around movement, discipline, and personal style. Bringing together URBAN and CORE, we blend everyday fashion with performance-inspired design — versatile pieces that move effortlessly across every part of life. Our culture is part of our identity, not a design trend. Quality over shortcuts, always.",
    image_url: "/images/brand/vision-lavender-doorway.jpg",
  },
  {
    id: "fallback-owner",
    section: "owner",
    title: "From the founder",
    subtitle: "Sri Sai Shivani Kaligotla — Founder",
    body: "GAMANA began with a simple belief: what you wear should carry where you come from — and keep up with where you're going. We started in Hyderabad in 2026 with two lines, URBAN and CORE, and one mindset: from gym to street, without changing who you are. Every piece is made in small batches, tested for fit, print and finishing, and designed to move with you.",
    image_url: "/images/brand/logo-lockup.jpg",
  },
  {
    id: "fallback-footer",
    section: "footer",
    title: "gamana",
    subtitle: "What Grounds You. Moves You.",
    body: "Instagram: https://www.instagram.com/gamana.wear",
    image_url: null,
  },
];

export const FALLBACK_TEAM: TeamMember[] = [
  {
    id: "6861b8b1-6c2a-498b-a276-cc9723ce44fb",
    name: "Sri Sai Shivani Kaligotla",
    role: "Founder",
    bio: "Founder of GAMANA — Hyderabad-born and movement-obsessed. Runs design, product and everything in between, and answers order messages personally.",
    photo_url: null,
    sort_order: 0,
  },
];
