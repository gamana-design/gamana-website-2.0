"use client";

import { useEffect, useState } from "react";

const THEMES = [
  { id: "porcelain", label: "Porcelain" },
  { id: "paper", label: "Paper" },
  { id: "dusk", label: "Dusk" },
] as const;

type ThemeId = (typeof THEMES)[number]["id"];

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" />
    </svg>
  );
}

function WavesIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M2 8c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2M2 14c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Colour-theme cycle: Porcelain (cool light) → Paper (warm light) → Dusk (dark).
 * The choice persists and is applied pre-paint by the layout script.
 */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeId | null>(null);

  useEffect(() => {
    setTheme((document.documentElement.dataset.theme as ThemeId) || "porcelain");
  }, []);

  function cycle() {
    const idx = theme ? THEMES.findIndex((t) => t.id === theme) : -1;
    const next = THEMES[(idx + 1) % THEMES.length] ?? THEMES[0];
    document.documentElement.dataset.theme = next.id;
    try {
      localStorage.setItem("gamana.theme.v1", next.id);
    } catch {
      /* private mode — theme applies for this visit only */
    }
    setTheme(next.id);
  }

  const current = THEMES.find((t) => t.id === theme) ?? null;
  const nextLabel = current ? THEMES[(THEMES.indexOf(current) + 1) % THEMES.length].label : "Dusk";

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={current ? `Colour theme: ${current.label}. Switch to ${nextLabel}` : "Switch colour theme"}
      title={current ? `${current.label} — switch to ${nextLabel}` : "Colour theme"}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-3 text-fg-muted transition-colors hover:border-fg hover:text-fg"
    >
      {theme === "dusk" ? <MoonIcon /> : theme === "paper" ? <WavesIcon /> : <SunIcon />}
      <span className="hidden text-xs sm:inline">{current?.label ?? "Theme"}</span>
    </button>
  );
}
