"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/#story", label: "Story" },
  { href: "/track", label: "Track" },
];

export default function Header() {
  const { count, ready } = useCart();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-page/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5"
          aria-label="GAMANA — home"
        >
          <Image
            src="/images/brand/logo-glyph.png"
            alt=""
            aria-hidden="true"
            width={34}
            height={16}
            className="h-4 w-auto"
            priority
          />
          <span className="wordmark text-xl leading-none">gamana</span>
          <span className="font-telugu hidden text-sm text-fg-faint sm:inline" translate="no">
            గమన
          </span>
        </Link>

        <nav className="flex items-center gap-0.5 sm:gap-1" aria-label="Primary">
          {links.map((l) => {
            const active = l.href === pathname;
            // "Story" is a home-page anchor — drop it on the tightest screens
            const mobileHide = l.href === "/#story";
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm transition-colors hover:text-fg ${
                  mobileHide ? "hidden sm:flex" : "flex"
                } ${active ? "text-fg" : "text-fg-muted"}`}
              >
                {l.label}
                {active ? (
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                ) : null}
              </Link>
            );
          })}
          <ThemeToggle />
          <Link
            href="/checkout"
            className="ml-1 inline-flex min-h-11 items-center gap-2 rounded-full bg-strong px-3.5 text-sm text-fg-inverse transition-colors hover:bg-strong-hover sm:px-4"
          >
            Bag
            <span
              className={`num inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-semibold ${
                ready && count > 0 ? "bg-accent text-accent-fg" : "bg-fg-inverse/15 text-fg-inverse/80"
              }`}
              aria-live="polite"
              aria-label={`${ready ? count : 0} items in bag`}
            >
              {ready ? count : "0"}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
