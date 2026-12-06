# GAMANA — website 2.0

Single-page marketing + e-commerce site for **GAMANA (గమన)** — *What Grounds You. Moves You.*
URBAN × CORE apparel from Hyderabad.

## Stack

- **Next.js 15 (App Router) + TypeScript + Tailwind v4** — deployed on Vercel
- **Supabase** — Postgres data, Auth (owner-only, public sign-ups disabled), Storage (`assets` bucket), Edge Functions
- **Razorpay Checkout** — serverless `create-checkout` + `razorpay-webhook` (payment capture)
- **Resend** (dormant until API key is set) — order email to the business
- **Meta WhatsApp Cloud API** (dormant until keys are set) — owner notifications + owner-driven bot

Brand tokens live in `src/lib/brand.ts` (from the GAMANA Brand & Design System Spec v1.0) and are
mirrored into `src/app/globals.css` `@theme`.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Hero, drop grid, brand glimpse (vision / founder / team), identity art band |
| `/shop` | Product listing — every card has **Add to cart** **and** **Buy now** |
| `/product/[slug]` | Gallery, size + quantity selection, stock, both purchase buttons |
| `/checkout` | Bag → customer details → Razorpay Checkout → order confirmation |
| `/track` | Order status lookup (`ORD-######` or legacy numbers) |
| `/admin` | Owner panel (Supabase Auth login) — edit all site text/images, products, team, orders |

## Content editing (no code, no deploys)

All site copy and images are rows in Supabase (`site_content`, `products`, `team_members`) and are
read live on every request. The owner edits them at `/admin` with structured forms; images upload
to the public `assets` storage bucket. RLS (`is_admin()`) enforces that only the owner account can
write.

## Local development

```bash
npm install
npm run dev
```

`.env.local` (public values only — the anon key is public by design):

```
NEXT_PUBLIC_SUPABASE_URL=https://davgdipioxtgaasoehpb.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Supabase edge functions (already deployed)

- `create-checkout` — server-side pricing + stock check → Razorpay order
- `razorpay-webhook` — HMAC-verified `payment.captured` → order `placed`/`paid` → Resend + WhatsApp
- `order-status` — public order lookup used by `/track` and post-payment polling
- `whatsapp-webhook` — Meta verification + owner commands (`shipped ORD-######`, `orders`)

## Owner account

`gamana1026@gmail.com` — change the temporary password at `/admin` → **Change password** after
first sign-in. Public sign-ups are disabled; this is the only login.
