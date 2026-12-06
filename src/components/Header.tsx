"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import { brand } from "@/lib/brand";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/#story", label: "Story" },
  { href: "/track", label: "Track order" },
];

export default function Header() {
  const { count, ready } = useCart();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-bone/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="GAMANA home">
          <Image
            src="/images/brand/logo-glyph.png"
            alt="GAMANA runner glyph"
            width={34}
            height={16}
            className="h-4 w-auto"
            priority
          />
          <span className="wordmark text-xl leading-none">gamana</span>
          <span className="font-telugu hidden text-sm text-ink/50 sm:inline">గమన</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-3 py-1.5 text-sm transition hover:bg-ink/5 ${
                pathname === l.href ? "text-ink" : "text-ink/70"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/checkout"
            className="ml-1 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-1.5 text-sm text-bone transition hover:bg-ink-soft"
          >
            Bag
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[0.7rem] font-semibold ${
                ready && count > 0 ? "bg-ember text-bone" : "bg-bone/20 text-bone/80"
              }`}
            >
              {ready ? count : "0"}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
