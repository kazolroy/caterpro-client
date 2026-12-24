"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus, Trash2 } from "lucide-react";
import { api, useApi } from "@/lib/api";
import type { Category, MenuItem, Pkg } from "@/lib/types";
import { ImageInput } from "./ImageInput";
import { ErrorBox, PageTitle, Spinner } from "./ui";

const foodTypes = ["Appetizer", "Main Course", "Side Dish", "Dessert", "Beverage"];
type Row = MenuItem & { key: number };
let seq = 0;
const newItem = (): Row => ({ key: ++seq, name: "", description: "", category: "Main Course", image: "" });
const blank = () => ({ name: "", shortDescription: "", description: "", categoryId: "", images: [""], pricePerPerson: "", minGuests: "", additionalInfo: "", available: true, menuItems: [newItem()] });

/** Create and edit in one form; the menu is part of the package. */
export function PackageForm({ id, base }: { id?: string; base: "manager" | "admin" }) {
  const router = useRouter();
  const categories = useApi<Category[]>("/categories", false);
  const existing = useApi<Pkg>(id ? `/${base}/packages/${id}` : null);
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const p = existing.data;
    if (p) setForm({ name: p.name, shortDescription: p.shortDescription, description: p.description, categoryId: p.categoryId, images: p.images, pricePerPerson: String(p.pricePerPerson), minGuests: String(p.minGuests), additionalInfo: p.additionalInfo, available: p.available, menuItems: p.menuItems.map((m) => ({ ...m, key: ++seq })) });
  }, [existing.data]);
  if (id && existing.error) return <ErrorBox message={existing.error} retry={existing.reload} />;
  if (id && !existing.data) return <Spinner />;

  const set = (changes: Partial<ReturnType<typeof blank>>) => setForm((f) => ({ ...f, ...changes }));
  const bind = (k: "name" | "shortDescription" | "description" | "categoryId" | "pricePerPerson" | "minGuests" | "additionalInfo") => ({ value: form[k], onChange: (e: { target: { value: string } }) => set({ [k]: e.target.value }) });
  const item = (i: number, changes: Partial<MenuItem>) => setForm((f) => ({ ...f, menuItems: f.menuItems.map((m, j) => (j === i ? { ...m, ...changes } : m)) }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.menuItems.length) return void toast.error("Add at least one menu item");
    setBusy(true);
    try {
      const body = { ...form, images: form.images.filter(Boolean), pricePerPerson: Number(form.pricePerPerson), minGuests: Number(form.minGuests), menuItems: form.menuItems.map(({ key, ...m }) => m) };
      const res = await api(id ? `/${base}/packages/${id}` : `/${base}/packages`, { method: id ? "PUT" : "POST", body });
      toast.success(res.message);
      router.push(`/dashboard/${base}/packages`);
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  };
  return (
    <>
      <PageTitle title={id ? "Edit package" : "Create package"} />
      <form onSubmit={submit} className="space-y-6">
        <section className="panel grid gap-4 md:grid-cols-2">
          <label className="field">Package name<input className="input" required minLength={3} maxLength={80} {...bind("name")} /></label>
          <label className="field">Catering category
            <select className="select" required {...bind("categoryId")}><option value="">Choose...</option>{categories.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
          </label>
          <label className="field">Price per person (BDT)<input className="input" type="number" required min={50} max={100000} step={1} {...bind("pricePerPerson")} /></label>
          <label className="field">Minimum guest count<input className="input" type="number" required min={1} max={5000} step={1} {...bind("minGuests")} /></label>
          <label className="field md:col-span-2">Short description<input className="input" required minLength={10} maxLength={160} {...bind("shortDescription")} /></label>
          <label className="field md:col-span-2">Full description<textarea className="textarea" rows={4} required minLength={30} maxLength={2000} {...bind("description")} /></label>
          <label className="field md:col-span-2">Additional information<textarea className="textarea" rows={2} maxLength={1000} {...bind("additionalInfo")} /></label>
          {form.images.map((src, i) => (
            <div key={i} className="flex items-end gap-2 md:col-span-2">
              <div className="flex-1"><ImageInput label={`Package image ${i + 1}`} required={i === 0} value={src} onChange={(v) => setForm((f) => ({ ...f, images: f.images.map((x, j) => (j === i ? v : x)) }))} /></div>
              {i > 0 && <button type="button" className="btn btn-ghost btn-square text-error" aria-label="Remove image" onClick={() => set({ images: form.images.filter((_, j) => j !== i) })}><Trash2 className="size-4" /></button>}
            </div>
          ))}
          {form.images.length < 6 && <button type="button" className="btn btn-sm btn-ghost justify-self-start" onClick={() => set({ images: [...form.images, ""] })}><Plus className="size-4" />Add image</button>}
          <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" className="toggle toggle-primary" checked={form.available} onChange={(e) => set({ available: e.target.checked })} />Available for booking</label>
        </section>
        <section className="panel space-y-4">
          <h2 className="text-xl font-semibold">Included menu items ({form.menuItems.length})</h2>
          {form.menuItems.map((m, i) => (
            <fieldset key={m.key} className="grid gap-3 rounded-box border border-base-300 p-4 md:grid-cols-2">
              <label className="field">Item name<input className="input" required minLength={2} maxLength={80} value={m.name} onChange={(e) => item(i, { name: e.target.value })} /></label>
              <label className="field">Food category<select className="select" value={m.category} onChange={(e) => item(i, { category: e.target.value })}>{foodTypes.map((t) => <option key={t}>{t}</option>)}</select></label>
              <label className="field md:col-span-2">Short description<input className="input" required minLength={5} maxLength={250} value={m.description} onChange={(e) => item(i, { description: e.target.value })} /></label>
              <ImageInput label="Item image (optional)" value={m.image ?? ""} onChange={(v) => item(i, { image: v })} />
              <button type="button" className="btn btn-sm btn-outline btn-error self-end justify-self-end" onClick={() => set({ menuItems: form.menuItems.filter((_, j) => j !== i) })}><Trash2 className="size-4" />Remove item</button>
            </fieldset>
          ))}
          <button type="button" className="btn btn-outline btn-primary" onClick={() => set({ menuItems: [...form.menuItems, newItem()] })}><Plus className="size-4" />Add menu item</button>
        </section>
        <button className="btn btn-primary w-full" disabled={busy}>{busy && <span className="loading loading-spinner loading-sm" />}{id ? "Save changes" : "Publish package"}</button>
      </form>
    </>
  );
}
