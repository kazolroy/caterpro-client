"use client";
import { useState } from "react";
import Link from "next/link";
import { useApi } from "@/lib/api";
import { bdt } from "@/lib/format";
import type { Category, Pkg } from "@/lib/types";
import { ActionButton } from "./actions";
import { MenuList } from "./MenuList";
import { Empty, ErrorBox, Img, Modal, PageTitle, Spinner } from "./ui";

/** Package list shared by the manager (own packages) and admin (all packages). */
export function PackageAdmin({ base }: { base: "manager" | "admin" }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [view, setView] = useState<Pkg | null>(null);
  const categories = useApi<Category[]>("/categories", false);
  const { data, loading, error, reload } = useApi<Pkg[]>(`/${base}/packages`);
  const rows = data?.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) && (!category || p.categoryId === category));
  return (
    <>
      <PageTitle title={base === "manager" ? "My catering packages" : "All catering packages"} action={base === "manager" && <Link href="/dashboard/manager/packages/new" className="btn btn-primary">Create package</Link>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <input aria-label="Search packages" className="input input-sm w-full sm:w-64" placeholder="Search packages" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Category" className="select select-sm w-full sm:w-56" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{categories.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
      </div>
      {loading && !data ? <Spinner /> : error ? <ErrorBox message={error} retry={reload} /> : !rows?.length ? <Empty title="No packages found" /> : (
        <div className="panel overflow-x-auto p-0"><table className="table">
          <thead><tr><th>Package</th>{base === "admin" && <th>Caterer</th>}<th>Price</th><th>Min guests</th><th>Menu</th><th>Availability</th><th>Actions</th></tr></thead>
          <tbody>{rows.map((p) => (
            <tr key={p._id}>
              <td><div className="flex min-w-56 items-center gap-3"><Img src={p.images[0]} alt="" className="h-12 w-16 rounded-field" /><div><b>{p.name}</b><p className="text-xs opacity-60">{p.category?.name}</p></div></div></td>
              {base === "admin" && <td>{p.manager?.businessName || p.manager?.name}</td>}
              <td className="whitespace-nowrap">{bdt(p.pricePerPerson)}</td><td>{p.minGuests}</td>
              <td><button className="btn btn-xs btn-ghost" onClick={() => setView(p)}>{p.menuItems.length} items</button></td>
              <td><span className={`badge badge-sm whitespace-nowrap ${!p.visible ? "badge-error" : p.available ? "badge-success" : "badge-ghost"}`}>{!p.visible ? "Hidden by admin" : p.available ? "Available" : "Unavailable"}</span></td>
              <td><div className="flex gap-2">
                <Link className="btn btn-xs btn-outline btn-primary" href={`/dashboard/${base}/packages/${p._id}`}>Edit</Link>
                {base === "admin" && <ActionButton path={`/admin/packages/${p._id}/visibility`} body={{ visible: !p.visible }} confirm={`${p.visible ? "Hide" : "Show"} "${p.name}" ${p.visible ? "from" : "to"} customers?`} done={reload} className="btn btn-xs">{p.visible ? "Hide" : "Show"}</ActionButton>}
                <ActionButton path={`/${base}/packages/${p._id}`} method="DELETE" confirm={`Delete "${p.name}"? Existing booking records are kept.`} done={reload} className="btn btn-xs btn-error btn-outline">Delete</ActionButton>
              </div></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
      <Modal open={!!view} title={view?.name ?? ""} onClose={() => setView(null)} wide>
        {view && <><p className="mb-3 text-sm">{view.description}</p><MenuList items={view.menuItems} /><div className="modal-action"><button className="btn" onClick={() => setView(null)}>Close</button></div></>}
      </Modal>
    </>
  );
}
