"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getSiteContent } from "@/lib/queries";
import type { SiteContent } from "@/lib/types";
import { brand } from "@/lib/brand";

const DEFAULT_FOOTER: SiteContent = {
  id: "footer",
  section: "footer",
  title: "gamana",
  subtitle: brand.tagline,
  body: `Instagram: ${brand.instagram}`,
  image_url: null,
};

type SocialLink = { label: string; url: string };

function parseSocials(body: string | null): SocialLink[] {
  if (!body) return [];
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^(.+?):\s*(https?:\/\/\S+)$/);
      if (m) return { label: m[1].trim(), url: m[2] };
      const urlOnly = line.match(/^(https?:\/\/\S+)$/);
      if (urlOnly) {
        try {
          return { label: new URL(urlOnly[1]).hostname.replace("www.", ""), url: urlOnly[1] };
        } catch {
          return null;
        }
      }
      return null;
    })
    .filter((x): x is SocialLink => x !== null);
}

export default function Footer() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_FOOTER);

  useEffect(() => {
    let alive = true;
    getSiteContent()
      .then((rows) => {
        if (!alive) return;
        const footer = rows.find((r) => r.section === "footer");
        if (footer) {
          setContent({
            ...footer,
            title: footer.title ?? DEFAULT_FOOTER.title,
            subtitle: footer.subtitle ?? DEFAULT_FOOTER.subtitle,
          });
        }
      })
      .catch(() => {
        /* keep defaults */
      });
    return () => {
      alive = false;
    };
  }, []);

  const socials = parseSocials(content.body);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-ink/10 bg-bone">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <Image
              src="/images/brand/logo-wordmark.png"
              alt="GAMANA wordmark"
              width={300}
              height={114}
              className="mb-4 h-auto w-56"
            />
            <p className="font-telugu text-sm tracking-[0.35em] text-ink/60">గమన</p>
            <p className="mt-2 max-w-xs text-sm text-ink/70">{content.subtitle ?? brand.tagline}</p>
          </div>

          <div className="grid gap-10 sm:grid-cols-2">
            <div>
              <p className="label mb-3 text-ink/50">Explore</p>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/shop" className="text-ink/80 hover:text-ink">
                    Shop
                  </Link>
                </li>
                <li>
                  <Link href="/#story" className="text-ink/80 hover:text-ink">
                    Our story
                  </Link>
                </li>
                <li>
                  <Link href="/track" className="text-ink/80 hover:text-ink">
                    Track an order
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="label mb-3 text-ink/50">Follow</p>
              <ul className="space-y-2 text-sm">
                {socials.length > 0 ? (
                  socials.map((s) => (
                    <li key={s.url}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-ink/80 hover:text-ink"
                      >
                        {s.label} ↗
                      </a>
                    </li>
                  ))
                ) : (
                  <li className="text-ink/50">{content.body}</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ink/10 pt-6 text-xs text-ink/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} GAMANA · Hyderabad, India ·{" "}
            <span className="text-ink/70">{brand.campaignLine}</span>
          </p>
          <Link href="/admin" className="hover:text-ink">
            Owner login
          </Link>
        </div>
      </div>
    </footer>
  );
}
