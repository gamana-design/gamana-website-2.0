import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-telugu";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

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
  themeColor: "#F5EDDA",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* preconnect for owner-uploaded assets on Supabase Storage */}
        <link rel="preconnect" href="https://davgdipioxtgaasoehpb.supabase.co" crossOrigin="anonymous" />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <CartProvider>
          <Header />
          <main id="main" className="min-h-[70vh]">
            {children}
          </main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
