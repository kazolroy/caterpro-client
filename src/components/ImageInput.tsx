"use client";
import { useState } from "react";
import toast from "react-hot-toast";

const key = process.env.NEXT_PUBLIC_IMGBB_KEY;

/** Paste an image URL, or upload a file when an imgbb key is configured. */
export function ImageInput({ label, value, onChange, required }: { label: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  const [busy, setBusy] = useState(false);
  const upload = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5_000_000) return void toast.error("Choose an image under 5 MB");
    setBusy(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body: form }).then((r) => r.json());
      if (!res.success) throw new Error();
      onChange(res.data.url);
      toast.success("Image uploaded");
    } catch {
      toast.error("Upload failed. Paste an image URL instead.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="field">
      <label className="field">{label}
        <input className="input" type="url" placeholder="https://..." required={required} value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
      {key && <input type="file" accept="image/*" aria-label={`Upload ${label}`} className="file-input file-input-sm w-full" disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />}
    </div>
  );
}
