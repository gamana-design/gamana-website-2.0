"use client";

import { useEffect, useState } from "react";
import { getProducts, getTeam } from "@/lib/queries";
import ProductCard from "./ProductCard";
import Reveal from "./Reveal";
import type { Product, TeamMember } from "@/lib/types";

export function ProductGrid({ initial }: { initial: Product[] | null }) {
  const [products, setProducts] = useState<Product[] | null>(initial);

  useEffect(() => {
    if (initial) return;
    let alive = true;
    getProducts()
      .then((rows) => alive && setProducts(rows))
      .catch(() => alive && setProducts([]));
    return () => {
      alive = false;
    };
  }, [initial]);

  if (products === null) {
    return (
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[4/5] rounded-2xl bg-ink/10" />
            <div className="mt-4 h-4 w-2/3 rounded bg-ink/10" />
            <div className="mt-2 h-4 w-1/3 rounded bg-ink/10" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <p className="py-8 text-center text-fg-muted">
        The next drop is being prepared. Check back soon.
      </p>
    );
  }

  return (
    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p, i) => (
        <Reveal key={p.id} delay={(i % 3) * 90}>
          <ProductCard product={p} />
        </Reveal>
      ))}
    </div>
  );
}

export function TeamStrip({ initial }: { initial: TeamMember[] | null }) {
  const [team, setTeam] = useState<TeamMember[] | null>(initial);

  useEffect(() => {
    if (initial) return;
    let alive = true;
    getTeam()
      .then((rows) => alive && setTeam(rows))
      .catch(() => alive && setTeam([]));
    return () => {
      alive = false;
    };
  }, [initial]);

  if (team === null) {
    return (
      <div className="grid gap-6 sm:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card animate-pulse p-6">
            <div className="h-16 w-16 rounded-full bg-ink/10" />
            <div className="mt-4 h-4 w-1/2 rounded bg-ink/10" />
          </div>
        ))}
      </div>
    );
  }

  if (team.length === 0) return null;

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {team.map((m, i) => (
        <Reveal key={m.id} delay={(i % 3) * 90}>
          <div className="card flex h-full flex-col p-6">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-ink/5">
              {m.photo_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={m.photo_url}
                  alt={`Portrait of ${m.name}`}
                  width={64}
                  height={64}
                  loading="lazy"
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="font-display text-xl font-semibold text-fg-muted"
                >
                  {m.name
                    .split(" ")
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")}
                </span>
              )}
            </div>
            <p className="font-display mt-4 text-lg font-semibold">{m.name}</p>
            {m.role ? <p className="label mt-1.5 text-accent-strong">{m.role}</p> : null}
            {m.bio ? <p className="mt-3 text-sm leading-relaxed text-fg-muted">{m.bio}</p> : null}
          </div>
        </Reveal>
      ))}
    </div>
  );
}
