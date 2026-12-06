"use client";

import { useEffect, useState } from "react";
import ImageField from "./ImageField";
import { getSupabase } from "@/lib/supabase";
import type { SiteContent } from "@/lib/types";

const SECTION_HINTS: Record<string, string> = {
  hero: "The top of the home page. Title is the big headline, subtitle is the small eyebrow above it.",
  vision: "The vision block in the brand glimpse section.",
  owner: "The founder note in the brand glimpse section.",
  footer: "Title and subtitle show in the footer. Body: one 'Name: https://link' per line — these become the social links (e.g. 'Instagram: https://www.instagram.com/gamana.wear').",
};

function Editor({ row, onSaved }: { row: SiteContent; onSaved: () => void }) {
  const [draft, setDraft] = useState<SiteContent>(row);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => setDraft(row), [row]);

  async function save() {
    setSaving(true);
    setMsg(null);
    const { error } = await getSupabase()
      .from("site_content")
      .update({
        title: draft.title,
        subtitle: draft.subtitle,
        body: draft.body,
        image_url: draft.image_url,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id);
    setSaving(false);
    setMsg(error ? `Error: ${error.message}` : "Saved — live on the site now ✓");
    if (!error) onSaved();
  }

  return (
    <div className="card p-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="label rounded-full bg-ink/5 px-3 py-1 text-fg">{row.section}</p>
        {msg ? <p className={`text-sm ${msg.startsWith("Error") ? "text-danger" : "text-success"}`}>{msg}</p> : null}
      </div>
      <div className="grid gap-4">
        <div>
          <label className="input-label">Title</label>
          <input
            className="input"
            value={draft.title ?? ""}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </div>
        <div>
          <label className="input-label">Subtitle</label>
          <input
            className="input"
            value={draft.subtitle ?? ""}
            onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
          />
        </div>
        <div>
          <label className="input-label">Body</label>
          <textarea
            className="input min-h-28"
            rows={5}
            value={draft.body ?? ""}
            onChange={(e) => setDraft({ ...draft, body: e.target.value })}
          />
        </div>
        <ImageField
          label="Image"
          value={draft.image_url}
          onChange={(v) => setDraft({ ...draft, image_url: v })}
        />
        {SECTION_HINTS[row.section] ? (
          <p className="text-xs text-fg-faint">{SECTION_HINTS[row.section]}</p>
        ) : null}
        <div className="flex justify-end">
          <button type="button" className="btn-ink btn-sm" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ContentEditor() {
  const [rows, setRows] = useState<SiteContent[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    const { data, error } = await getSupabase()
      .from("site_content")
      .select("*")
      .order("section", { ascending: true });
    if (error) setError(error.message);
    else setRows(data as SiteContent[]);
  }

  useEffect(() => {
    void load();
  }, []);

  if (error) {
    return <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>;
  }
  if (rows === null) {
    return <div className="card h-40 animate-pulse" />;
  }

  return (
    <div className="grid gap-5">
      <p className="text-sm text-fg-muted">
        Every section of the public site reads from these rows. Save and it is live immediately —
        no deploy, no code.
      </p>
      {rows.map((r) => (
        <Editor key={r.id} row={r} onSaved={load} />
      ))}
    </div>
  );
}
