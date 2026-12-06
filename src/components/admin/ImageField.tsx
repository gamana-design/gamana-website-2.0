"use client";

import { useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase";

/**
 * URL + upload field for a single image. Uploads land in the public `assets`
 * storage bucket (policies: authenticated + is_admin). The chosen URL is what
 * gets stored on the row, so owners can also paste any external image URL.
 */
export default function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  hint?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setError(null);
    setUploading(true);
    try {
      const sb = getSupabase();
      const safe = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").toLowerCase();
      const path = `admin/${Date.now()}-${safe}`;
      const { error: upErr } = await sb.storage.from("assets").upload(path, file, {
        cacheControl: "2592000",
        upsert: false,
      });
      if (upErr) throw upErr;
      const { data } = sb.storage.from("assets").getPublicUrl(path);
      onChange(data.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <label className="input-label">{label}</label>
      <div className="flex gap-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-ink/15 bg-page-deep">
          {value ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={value} alt="" className="h-20 w-20 object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-[0.6rem] text-fg-faint">
              no image
            </div>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <input
            className="input"
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value || null)}
            placeholder="Image URL (or upload below)"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn-ghost btn-sm"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? "Uploading…" : "Upload image"}
            </button>
            {value ? (
              <button
                type="button"
                className="text-xs text-fg-muted underline underline-offset-2 hover:text-danger"
                onClick={() => onChange(null)}
              >
                Clear
              </button>
            ) : null}
          </div>
          {hint ? <p className="text-xs text-fg-faint">{hint}</p> : null}
          {error ? <p className="text-xs text-danger">{error}</p> : null}
        </div>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void upload(f);
        }}
      />
    </div>
  );
}
