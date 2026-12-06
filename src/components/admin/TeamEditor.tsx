"use client";

import { useEffect, useState } from "react";
import ImageField from "./ImageField";
import { getSupabase } from "@/lib/supabase";
import type { TeamMember } from "@/lib/types";

type Draft = {
  id: string | null;
  name: string;
  role: string;
  bio: string;
  photo_url: string | null;
  sort_order: string;
};

const EMPTY: Draft = { id: null, name: "", role: "", bio: "", photo_url: null, sort_order: "0" };

export default function TeamEditor() {
  const [rows, setRows] = useState<TeamMember[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [formMsg, setFormMsg] = useState<string | null>(null);

  async function load() {
    setError(null);
    const { data, error } = await getSupabase()
      .from("team_members")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) setError(error.message);
    else setRows(data as TeamMember[]);
  }

  useEffect(() => {
    void load();
  }, []);

  async function save() {
    if (!draft) return;
    setSaving(true);
    setFormMsg(null);
    const payload = {
      name: draft.name.trim(),
      role: draft.role.trim() || null,
      bio: draft.bio.trim() || null,
      photo_url: draft.photo_url,
      sort_order: parseInt(draft.sort_order, 10) || 0,
    };
    if (!payload.name) {
      setSaving(false);
      setFormMsg("Name is required.");
      return;
    }
    const { error } = draft.id
      ? await getSupabase().from("team_members").update(payload).eq("id", draft.id)
      : await getSupabase().from("team_members").insert(payload);
    setSaving(false);
    if (error) {
      setFormMsg(`Error: ${error.message}`);
      return;
    }
    setDraft(null);
    void load();
  }

  async function remove(m: TeamMember) {
    if (!window.confirm(`Remove ${m.name} from the team?`)) return;
    const { error } = await getSupabase().from("team_members").delete().eq("id", m.id);
    if (error) setError(error.message);
    void load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-fg-muted">The “Who moves with us” section on the home page.</p>
        <button
          type="button"
          className="btn-ink btn-sm shrink-0"
          onClick={() => {
            setFormMsg(null);
            setDraft({ ...EMPTY });
          }}
        >
          + New member
        </button>
      </div>

      {error ? (
        <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>
      ) : null}

      {rows === null ? (
        <div className="card h-32 animate-pulse" />
      ) : (
        <div className="grid gap-3">
          {rows.map((m) => (
            <div key={m.id} className="card flex items-center gap-4 p-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink/5">
                {m.photo_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={m.photo_url} alt="" className="h-14 w-14 object-cover" />
                ) : (
                  <span className="font-display font-semibold text-fg-muted">
                    {m.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display font-semibold">{m.name}</p>
                <p className="text-xs text-fg-muted">
                  {m.role ?? "—"} · order {m.sort_order ?? 0}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => {
                    setFormMsg(null);
                    setDraft({
                      id: m.id,
                      name: m.name,
                      role: m.role ?? "",
                      bio: m.bio ?? "",
                      photo_url: m.photo_url,
                      sort_order: String(m.sort_order ?? 0),
                    });
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-ghost btn-sm text-danger"
                  onClick={() => remove(m)}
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
              {draft.id ? "Edit member" : "New member"}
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
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </div>
            <div>
              <label className="input-label">Role</label>
              <input
                className="input"
                value={draft.role}
                onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                placeholder="Founder / Design / Ops…"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="input-label">Bio</label>
              <textarea
                className="input min-h-24"
                rows={4}
                value={draft.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <ImageField
                label="Photo"
                value={draft.photo_url}
                onChange={(v) => setDraft({ ...draft, photo_url: v })}
                hint="Leave empty to show initials."
              />
            </div>
            <div>
              <label className="input-label">Sort order</label>
              <input
                className="input"
                value={draft.sort_order}
                onChange={(e) => setDraft({ ...draft, sort_order: e.target.value })}
                inputMode="numeric"
              />
            </div>
          </div>
          {formMsg ? (
            <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{formMsg}</p>
          ) : null}
          <div className="flex justify-end">
            <button type="button" className="btn-ink" onClick={save} disabled={saving}>
              {saving ? "Saving…" : draft.id ? "Save member" : "Add member"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
