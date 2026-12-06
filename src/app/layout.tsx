import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-telugu";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getSiteContentSafe } from "@/lib/queries";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://gamana-wear.vercel.app"),
  title: {
    default: "GAMANA — What Grounds You. Moves You.",
    template: "%s · GAMANA",
  },
  description:
    "GAMANA is a contemporary apparel brand built around movement, discipline, and personal style. URBAN × CORE — everyday fashion and performance-inspired design from Hyderabad. Two lines. One mindset.",
  openGraph: {
    title: "GAMANA — What Grounds You. Moves You.",
    description:
      "Rooted in origin, made to move. Casual streetwear and performance apparel — URBAN × CORE.",
    images: ["/images/brand/hero-duo-doorway.jpg"],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#151420" },
    { media: "(prefers-color-scheme: light)", color: "#F3F4F1" },
  ],
};

/**
 * Sets the colour theme before first paint (no flash): persisted choice,
 * else the OS preference. Themes: porcelain (light) / paper (light) / dusk (dark).
 */
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("gamana.theme.v1");if(t!=="paper"&&t!=="porcelain"&&t!=="dusk"){t=(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)?"dusk":"porcelain"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // One cached read (revalidate 10s) feeds the footer everywhere — no client fetch.
  const contentRows = await getSiteContentSafe();
  const footer = contentRows.find((r) => r.section === "footer") ?? null;

  return (
    <html lang="en" data-theme="porcelain" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* preconnects: owner-uploaded assets + Razorpay checkout */}
        <link rel="preconnect" href="https://davgdipioxtgaasoehpb.supabase.co" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://checkout.razorpay.com" />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <CartProvider>
          <Header />
          <main id="main" className="min-h-[70vh]">
            {children}
          </main>
          <Footer content={footer} />
        </CartProvider>
      </body>
    </html>
  );
}
