"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { ActionButton } from "@/components/actions";
import { ImageInput } from "@/components/ImageInput";
import { Empty, ErrorBox, Img, Modal, PageTitle, Spinner } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import type { Category } from "@/lib/types";

export default function Page() {
  const { data, loading, error, reload } = useApi<Category[]>("/categories", false);
  const [form, setForm] = useState<Partial<Category> | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { _id, name, description, image } = form!;
      const res = await api(_id ? `/admin/categories/${_id}` : "/admin/categories", { method: _id ? "PUT" : "POST", body: { name, description, image } });
      toast.success(res.message);
      setForm(null);
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PageTitle title="Catering categories" action={<button className="btn btn-primary" onClick={() => setForm({ name: "", description: "", image: "" })}>Add category</button>} />
      {loading && !data ? <Spinner /> : error ? <ErrorBox message={error} retry={reload} /> : !data?.length ? <Empty title="No categories" /> : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {data.map((c) => (
            <article key={c._id} className="panel flex flex-col gap-2">
              <Img src={c.image} alt={c.name} className="aspect-video w-full rounded-field" />
              <h2 className="text-lg font-semibold">{c.name}</h2><p className="flex-1 text-sm">{c.description}</p>
              <div className="flex gap-2"><button className="btn btn-sm btn-outline btn-primary" onClick={() => setForm(c)}>Edit</button><ActionButton path={`/admin/categories/${c._id}`} method="DELETE" confirm={`Delete ${c.name}?`} done={reload} className="btn btn-sm btn-error btn-outline">Delete</ActionButton></div>
            </article>
          ))}
        </div>
      )}
      <Modal open={!!form} title={form?._id ? "Edit category" : "Add category"} onClose={() => setForm(null)}>
        {form && (
          <form onSubmit={save} className="grid gap-3">
            <label className="field">Name<input className="input" required minLength={3} maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label className="field">Description<textarea className="textarea" required minLength={10} maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <ImageInput label="Image URL" required value={form.image ?? ""} onChange={(image) => setForm((f) => ({ ...f!, image }))} />
            <div className="modal-action"><button type="button" className="btn btn-ghost" onClick={() => setForm(null)}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy ? "Saving..." : "Save"}</button></div>
          </form>
        )}
      </Modal>
    </>
  );
}
