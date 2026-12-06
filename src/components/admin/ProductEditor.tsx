"use client";

import { useEffect, useState } from "react";
import ImageField from "./ImageField";
import { getSupabase } from "@/lib/supabase";
import { formatINR } from "@/lib/queries";
import type { Product } from "@/lib/types";

type Draft = {
  id: string | null;
  name: string;
  slug: string;
  description: string;
  price: string;
  quantity: string;
  sizes: string;
  is_active: boolean;
  image_url: string | null;
  gallery: string[];
};

const EMPTY: Draft = {
  id: null,
  name: "",
  slug: "",
  description: "",
  price: "",
  quantity: "10",
  sizes: "S, M, L, XL",
  is_active: true,
  image_url: null,
  gallery: [],
};

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseSizes(s: string): string[] {
  return s
    .split(",")
    .map((x) => x.trim().toUpperCase())
    .filter(Boolean);
}

export default function ProductEditor() {
  const [rows, setRows] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [formMsg, setFormMsg] = useState<string | null>(null);
  const [newGallery, setNewGallery] = useState("");

  async function load() {
    setError(null);
    const { data, error } = await getSupabase()
      .from("products")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) setError(error.message);
    else setRows(data as Product[]);
  }

  useEffect(() => {
    void load();
  }, []);

  function edit(p: Product) {
    setFormMsg(null);
    setDraft({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description ?? "",
      price: String(p.price),
      quantity: String(p.quantity),
      sizes: (p.sizes ?? []).join(", "),
      is_active: p.is_active,
      image_url: p.image_url,
      gallery: p.gallery ?? [],
    });
  }

  async function save() {
    if (!draft) return;
    setSaving(true);
    setFormMsg(null);
    const payload = {
      name: draft.name.trim(),
      slug: (draft.slug || slugify(draft.name)).trim(),
      description: draft.description.trim() || null,
      price: parseFloat(draft.price) || 0,
      quantity: parseInt(draft.quantity, 10) || 0,
      sizes: parseSizes(draft.sizes),
      is_active: draft.is_active,
      image_url: draft.image_url,
      gallery: draft.gallery,
      updated_at: new Date().toISOString(),
    };
    if (!payload.name || !payload.slug) {
      setSaving(false);
      setFormMsg("Name and slug are required.");
      return;
    }
    const { error } = draft.id
      ? await getSupabase().from("products").update(payload).eq("id", draft.id)
      : await getSupabase().from("products").insert(payload);
    setSaving(false);
    if (error) {
      setFormMsg(
        error.message.includes("duplicate key")
          ? "That slug is already used by another product."
          : `Error: ${error.message}`
      );
      return;
    }
    setDraft(null);
    void load();
  }

  async function remove(p: Product) {
    if (!window.confirm(`Delete “${p.name}”? This cannot be undone.`)) return;
    const { error } = await getSupabase().from("products").delete().eq("id", p.id);
    if (error) setError(error.message);
    void load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-fg-muted">
          Stock is manual — set the quantity you physically have. Hidden products stay out of the
          shop but keep their data.
        </p>
        <button
          type="button"
          className="btn-ink btn-sm shrink-0"
          onClick={() => {
            setFormMsg(null);
            setDraft({ ...EMPTY });
          }}
        >
          + New product
        </button>
      </div>

      {error ? (
        <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>
      ) : null}

      {rows === null ? (
        <div className="card h-40 animate-pulse" />
      ) : (
        <div className="grid gap-3">
          {rows.map((p) => (
            <div key={p.id} className="card flex items-center gap-4 p-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-page-deep">
                {p.image_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={p.image_url} alt="" className="h-16 w-16 object-cover" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display truncate font-semibold">{p.name}</p>
                <p className="mt-0.5 text-xs text-fg-muted">
                  {formatINR(typeof p.price === "string" ? parseFloat(p.price) : p.price)} · qty{" "}
                  {p.quantity} · /{p.slug}
                  {(p.sizes ?? []).length ? ` · ${(p.sizes ?? []).join("/")}` : ""}
                </p>
              </div>
              <span
                className={`label shrink-0 rounded-full px-3 py-1 ${
                  p.is_active ? "bg-success/15 text-success" : "bg-fg/10 text-fg-muted"
                }`}
              >
                {p.is_active ? "live" : "hidden"}
              </span>
              <div className="flex shrink-0 gap-2">
                <button type="button" className="btn-ghost btn-sm" onClick={() => edit(p)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-ghost btn-sm text-danger"
                  onClick={() => remove(p)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {draft ? (
        <div className="card space-y-4 p-6">
          <div className="flex items-center justify-between">
            <p className="font-display text-lg font-semibold">
              {draft.id ? "Edit product" : "New product"}
            </p>
            <button
              type="button"
              className="text-sm text-fg-muted underline underline-offset-2"
              onClick={() => setDraft(null)}
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="input-label">Name</label>
              <input
                className="input"
                value={draft.name}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    name: e.target.value,
                    slug: draft.id ? draft.slug : slugify(e.target.value),
                  })
                }
                placeholder="Godavari Tee — Sunset Ember"
              />
            </div>
            <div>
              <label className="input-label">Slug (URL)</label>
              <input
                className="input"
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: slugify(e.target.value) })}
                placeholder="godavari-tee-orange"
              />
            </div>
            <div>
              <label className="input-label">Price (₹)</label>
              <input
                className="input"
                value={draft.price}
                onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                inputMode="decimal"
                placeholder="1499"
              />
            </div>
            <div>
              <label className="input-label">Stock quantity (manual)</label>
              <input
                className="input"
                value={draft.quantity}
                onChange={(e) => setDraft({ ...draft, quantity: e.target.value })}
                inputMode="numeric"
                placeholder="10"
              />
            </div>
            <div>
              <label className="input-label">Sizes (comma separated)</label>
              <input
                className="input"
                value={draft.sizes}
                onChange={(e) => setDraft({ ...draft, sizes: e.target.value })}
                placeholder="S, M, L, XL, XXL"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-fg"
                  checked={draft.is_active}
                  onChange={(e) => setDraft({ ...draft, is_active: e.target.checked })}
                />
                Live in the shop
              </label>
            </div>
            <div className="sm:col-span-2">
              <label className="input-label">Description</label>
              <textarea
                className="input min-h-32"
                rows={6}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                placeholder="Fabric, fit, print, the story…"
              />
            </div>
            <div className="sm:col-span-2">
              <ImageField
                label="Cover image"
                value={draft.image_url}
                onChange={(v) => setDraft({ ...draft, image_url: v })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="input-label">Gallery</label>
              <div className="flex flex-wrap gap-2">
                {draft.gallery.map((g, i) => (
                  <div key={`${g}-${i}`} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={g} alt="" className="h-16 w-16 rounded-xl object-cover" />
                    <button
                      type="button"
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-strong text-xs text-fg-inverse"
                      onClick={() =>
                        setDraft({ ...draft, gallery: draft.gallery.filter((_, j) => j !== i) })
                      }
                      aria-label="Remove gallery image"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  className="input flex-1"
                  value={newGallery}
                  onChange={(e) => setNewGallery(e.target.value)}
                  placeholder="Paste an image URL and press Add…"
                />
                <button
                  type="button"
                  className="btn-ghost btn-sm shrink-0"
                  onClick={() => {
                    if (newGallery.trim()) {
                      setDraft({ ...draft, gallery: [...draft.gallery, newGallery.trim()] });
                      setNewGallery("");
                    }
                  }}
                >
                  Add URL
                </button>
                <label className="btn-ghost btn-sm shrink-0 cursor-pointer">
                  Upload
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const sb = getSupabase();
                      const path = `admin/${Date.now()}-${f.name.replace(/[^a-zA-Z0-9._-]+/g, "-").toLowerCase()}`;
                      void sb.storage
                        .from("assets")
                        .upload(path, f, { cacheControl: "2592000" })
                        .then(({ error }) => {
                          if (!error) {
                            const { data } = sb.storage.from("assets").getPublicUrl(path);
                            setDraft((d) => (d ? { ...d, gallery: [...d.gallery, data.publicUrl] } : d));
                          } else {
                            setFormMsg(`Upload error: ${error.message}`);
                          }
                        });
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          {formMsg ? (
            <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{formMsg}</p>
          ) : null}
          <div className="flex justify-end">
            <button type="button" className="btn-ink" onClick={save} disabled={saving}>
              {saving ? "Saving…" : draft.id ? "Save product" : "Create product"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
