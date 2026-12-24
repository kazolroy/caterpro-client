"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, useApi } from "@/lib/api";
import { date, label } from "@/lib/format";
import type { Person } from "@/lib/types";
import { ImageInput } from "./ImageInput";
import { ErrorBox, Img, PageTitle, Spinner } from "./ui";

const keys = ["name", "image", "phone", "address", "businessName", "businessDescription", "businessImage"] as const;

export function Profile() {
  const { data, loading, error, reload } = useApi<Person>("/me");
  const [form, setForm] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (data) setForm(Object.fromEntries(keys.map((k) => [k, data[k] ?? ""])));
  }, [data]);
  if (loading && !data) return <Spinner />;
  if (error || !data) return <ErrorBox message={error || "Profile unavailable"} retry={reload} />;
  const bind = (k: string) => ({ value: form[k] ?? "", onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value })) });
  const image = (k: string) => ({ value: form[k] ?? "", onChange: (v: string) => setForm((f) => ({ ...f, [k]: v })) });
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/me", { method: "PATCH", body: form });
      toast.success("Profile updated");
      // Reload so the header picks up the new name and photo.
      window.location.reload();
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  };
  return (
    <>
      <PageTitle title="Profile" text="Your e-mail address is your sign-in ID and cannot be changed here." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="panel self-start text-center">
          <Img src={data.image} alt={data.name} className="mx-auto size-28 rounded-full" />
          <h2 className="mt-3 text-xl font-semibold">{data.name}</h2>
          <p className="break-all text-sm">{data.email}</p>
          <p className="badge badge-accent mt-2">{label(data.role)}</p>
          <p className="mt-2 text-xs opacity-60">Member since {date(data.createdAt)}</p>
        </div>
        <form onSubmit={save} className="panel grid gap-4 sm:grid-cols-2 lg:col-span-2">
          <label className="field">Full name<input className="input" required minLength={2} {...bind("name")} /></label>
          <label className="field">Phone<input className="input" type="tel" pattern="\+?[0-9 \-]{7,20}" {...bind("phone")} /></label>
          <label className="field sm:col-span-2">Address<input className="input" maxLength={250} {...bind("address")} /></label>
          <div className="sm:col-span-2"><ImageInput label="Profile image URL" {...image("image")} /></div>
          {data.role === "manager" && (
            <>
              <h3 className="text-lg font-semibold sm:col-span-2">Business information</h3>
              <label className="field sm:col-span-2">Business name<input className="input" maxLength={80} {...bind("businessName")} /></label>
              <label className="field sm:col-span-2">Business description<textarea className="textarea" rows={4} maxLength={1000} {...bind("businessDescription")} /></label>
              <div className="sm:col-span-2"><ImageInput label="Business image URL" {...image("businessImage")} /></div>
            </>
          )}
          <button className="btn btn-primary sm:col-span-2" disabled={busy}>{busy ? "Saving..." : "Save changes"}</button>
        </form>
      </div>
    </>
  );
}
