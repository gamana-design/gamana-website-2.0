/**
 * Shared read helpers for the public catalog.
 * Used from both server components (SSR on Vercel) and client components
 * (client fetch fallback — the sandbox preview cannot reach Supabase from the server).
 */
import type { Product, SiteContent, TeamMember } from "./types";
import {
  FALLBACK_PRODUCTS,
  FALLBACK_SITE_CONTENT,
  FALLBACK_TEAM,
} from "./fallback-data";

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://davgdipioxtgaasoehpb.supabase.co";

export const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function edgeUrl(name: string): string {
  return `${SUPABASE_URL}/functions/v1/${name}`;
}

async function sbRest<T>(path: string): Promise<T> {
  if (!SUPABASE_ANON) throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY is not configured");
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    headers: {
      apikey: SUPABASE_ANON,
      Authorization: `Bearer ${SUPABASE_ANON}`,
      Accept: "application/json",
    },
    // ISR: cached at the edge, revalidated at most 10s after an admin edit.
    next: { revalidate: 10 },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Supabase REST ${res.status} on ${path}`);
  return (await res.json()) as T;
}

export async function getProducts(): Promise<Product[]> {
  return sbRest<Product[]>("/products?is_active=eq.true&order=created_at.asc");
}

export async function getProduct(slug: string): Promise<Product | null> {
  const rows = await sbRest<Product[]>(
    `/products?slug=eq.${encodeURIComponent(slug)}&is_active=eq.true&limit=1`
  );
  return rows[0] ?? null;
}

export async function getSiteContent(): Promise<SiteContent[]> {
  return sbRest<SiteContent[]>("/site_content?order=section.asc");
}

export async function getTeam(): Promise<TeamMember[]> {
  return sbRest<TeamMember[]>("/team_members?order=sort_order.asc");
}

/* ---------- safe wrappers for server components (fall back to client fetch) ---------- */

export async function getProductsSafe(): Promise<Product[]> {
  try {
    return await getProducts();
  } catch {
    return FALLBACK_PRODUCTS; // offline/degraded → build-time snapshot
  }
}

export async function getProductSafe(slug: string): Promise<Product | null | undefined> {
  try {
    return await getProduct(slug);
  } catch {
    // undefined = unknown whether the product exists → let the client retry
    return FALLBACK_PRODUCTS.find((p) => p.slug === slug) ?? undefined;
  }
}

export async function getSiteContentSafe(): Promise<SiteContent[]> {
  try {
    return await getSiteContent();
  } catch {
    return FALLBACK_SITE_CONTENT;
  }
}

export async function getTeamSafe(): Promise<TeamMember[]> {
  try {
    return await getTeam();
  } catch {
    return FALLBACK_TEAM;
  }
}

export function priceOf(p: Product): number {
  return typeof p.price === "string" ? parseFloat(p.price) : p.price;
}

export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}
