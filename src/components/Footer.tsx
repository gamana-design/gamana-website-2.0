import Link from "next/link";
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

/**
 * Server-rendered footer — receives its row from the root layout (cached read),
 * so no client fetch is needed on any page. Owner edits go live via ISR.
 */
export default function Footer({ content }: { content?: SiteContent | null }) {
  const title = content?.title ?? DEFAULT_FOOTER.title;
  const subtitle = content?.subtitle ?? DEFAULT_FOOTER.subtitle;
  const body = content?.body ?? DEFAULT_FOOTER.body;

  const socials = parseSocials(body);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-page">
      <div className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="wordmark text-2xl leading-none">{title || "gamana"}</p>
            <p className="font-telugu mt-2 text-sm tracking-[0.35em] text-fg-muted" translate="no">
              గమన
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-fg-muted">{subtitle}</p>
          </div>

          <nav aria-label="Footer">
            <p className="label mb-3 text-fg-faint">Explore</p>
            <ul className="space-y-1 text-sm">
              {[
                { href: "/shop", label: "Shop" },
                { href: "/#story", label: "Our story" },
                { href: "/track", label: "Track an order" },
                { href: "/checkout", label: "Your bag" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-flex min-h-9 items-center text-fg-muted transition-colors hover:text-fg"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="label mb-3 text-fg-faint">Follow</p>
            <ul className="space-y-1 text-sm">
              {socials.length > 0 ? (
                socials.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1 text-fg-muted transition-colors hover:text-fg"
                    >
                      {s.label}
                      <span aria-hidden="true" className="text-accent-strong">
                        ↗
                      </span>
                    </a>
                  </li>
                ))
              ) : (
                <li className="text-fg-faint">{body}</li>
              )}
            </ul>
          </div>
        </div>

        {/* oversized lockup — brand spec §4 */}
        <p
          aria-hidden="true"
          className="wordmark mt-14 -mb-[0.16em] select-none text-center text-[19vw] leading-[0.8] text-fg/[0.07] sm:text-[15vw] lg:text-[11.5rem]"
        >
          gamana
        </p>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-fg-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {year} GAMANA · Hyderabad, India ·{" "}
            <span className="text-fg">{brand.campaignLine}</span>
          </p>
          <Link href="/admin" className="underline-offset-2 hover:underline">
            Owner login
          </Link>
        </div>
      </div>
    </footer>
  );
}
