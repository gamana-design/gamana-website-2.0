/**
 * GAMANA brand & design system tokens.
 * Source of truth: GAMANA Brand & Design System Spec v1.0 (Drive).
 * Sampled from the live brand artwork, not a mood board.
 *
 * Rules:
 * - Bone is the page. Kalam Ink is the counterweight. Never more than one loud accent per view.
 * - URBAN = Ember. CORE = Neelam. The line is stated in the colour, not just the label.
 * - Gradient brush artwork (magenta/teal/violet/gold) is reserved for identity moments
 *   (wordmark, posters, brand art) — never UI chrome.
 */
export const brand = {
  colors: {
    ink: "#0B0B10", // Kalam Ink — primary ground, body copy
    ember: "#F2691E", // Godavari Ember — the one loud note, URBAN accent
    gold: "#FDAD42", // Sunset Gold — highlights, hover, sale
    lavender: "#D0A3C1", // Lavender Dusk — soft secondary
    lavenderDeep: "#936486", // Lavender Deep — depth
    violet: "#541097", // Gradient wordmark, deep tone — editorial accents only
    magenta: "#F6026A", // Gradient wordmark, loud stroke — editorial accents only
    teal: "#02B3B3", // Gradient wordmark, cool stroke — editorial accents only
    neelam: "#2F3AE0", // Neelam — CORE accent only
    bone: "#F5EDDA", // Bone — page background
  },
  tagline: "What Grounds You. Moves You.",
  campaignLine: "Rooted in origin, made to move.",
  telugu: "గమన",
  instagram: "https://www.instagram.com/gamana.wear",
} as const;
