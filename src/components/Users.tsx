"use client";
import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { api, useApi } from "@/lib/api";
import { date } from "@/lib/format";
import type { Paged, Person } from "@/lib/types";
import { ActionButton } from "./actions";
import { Empty, ErrorBox, Modal, PageTitle, Pagination, Spinner, Status } from "./ui";

const fields = [["name", "Full name", "text"], ["businessName", "Business name", "text"], ["email", "E-mail", "email"], ["phone", "Phone", "tel"], ["password", "Temporary password (8+, Aa1)", "password"]] as const;

function AddManager({ done }: { done: () => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      toast.success((await api("/admin/managers", { method: "POST", body })).message);
      setOpen(false);
      done();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button className="btn btn-primary" onClick={() => setOpen(true)}>Add catering manager</button>
      <Modal open={open} title="Add catering manager" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="grid gap-3">
          {fields.map(([name, text, type]) => <label key={name} className="field">{text}<input name={name} type={type} className="input" required minLength={name === "password" ? 8 : 2} /></label>)}
          <div className="modal-action"><button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy ? "Creating..." : "Create"}</button></div>
        </form>
      </Modal>
    </>
  );
}

export function Users({ role }: { role: "manager" | "customer" }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApi<Paged<Person> & { applications: Person[] }>(`/admin/users?role=${role}&page=${page}&search=${encodeURIComponent(search)}`);
  return (
    <>
      <PageTitle title={role === "manager" ? "Catering managers" : "Customers"} action={role === "manager" && <AddManager done={reload} />} />
      {role === "manager" && !!data?.applications.length && (
        <section className="panel mb-6 border-accent"><h2 className="mb-2 text-lg font-semibold">Partner applications</h2>
          {data.applications.map((u) => (
            <div key={u._id} className="flex flex-wrap items-center justify-between gap-3 border-t border-base-300 py-3">
              <div className="max-w-xl text-sm"><b>{u.businessName}</b> · {u.name} ({u.email})<p>{u.businessDescription}</p><p className="opacity-60">{u.phone} · {u.address}</p></div>
              <div className="flex gap-2"><ActionButton path={`/admin/users/${u._id}/partner`} body={{ approve: true }} confirm={`Approve ${u.businessName}?`} done={reload} className="btn btn-sm btn-primary">Approve</ActionButton><ActionButton path={`/admin/users/${u._id}/partner`} body={{ approve: false }} confirm="Decline this application?" done={reload} className="btn btn-sm btn-ghost">Decline</ActionButton></div>
            </div>
          ))}
        </section>
      )}
      <input aria-label="Search by name or email" className="input input-sm mb-4 w-full sm:w-72" placeholder="Search by name or e-mail" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      {loading && !data ? <Spinner /> : error ? <ErrorBox message={error} retry={reload} /> : !data?.items.length ? <Empty title="No users found" /> : (
        <div className="panel overflow-x-auto p-0"><table className="table">
          <thead><tr><th>Name</th><th>E-mail</th>{role === "manager" && <th>Business</th>}<th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{data.items.map((u) => (
            <tr key={u._id}>
              <td className="font-semibold">{u.name}</td><td>{u.email}</td>{role === "manager" && <td>{u.businessName}</td>}<td className="whitespace-nowrap">{date(u.createdAt)}</td><td><Status value={u.status} /></td>
              <td><div className="flex gap-2 whitespace-nowrap">
                <Link className="btn btn-xs btn-outline btn-primary" href={`/dashboard/admin/users/${u._id}`}>View</Link>
                <ActionButton path={`/admin/users/${u._id}/status`} body={{ status: u.status === "active" ? "inactive" : "active" }} confirm={`${u.status === "active" ? "Deactivate" : "Activate"} ${u.name}?`} done={reload} className="btn btn-xs">{u.status === "active" ? "Deactivate" : "Activate"}</ActionButton>
                {(role === "customer" ? (["manager", "admin"] as const) : (["customer"] as const)).map((r) => <ActionButton key={r} path={`/admin/users/${u._id}/role`} body={{ role: r }} confirm={`Change ${u.name}'s role to ${r}?`} done={reload} className="btn btn-xs btn-ghost">Make {r}</ActionButton>)}
              </div></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onPage={setPage} />}
    </>
  );
}
