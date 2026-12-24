"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ErrorBox, PageTitle, Spinner, Status } from "@/components/ui";
import { useApi } from "@/lib/api";
import { bdt, date, label } from "@/lib/format";
import type { Booking, Person, Pkg } from "@/lib/types";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error, reload } = useApi<{ user: Person; packages: Pkg[]; bookings: Booking[] }>(`/admin/users/${id}`);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorBox message={error || "Not found"} retry={reload} />;
  const u = data.user;
  return (
    <div className="space-y-6">
      <PageTitle title={u.name} text={`${label(u.role)} · joined ${date(u.createdAt)}`} action={<Status value={u.status} />} />
      <section className="panel grid gap-2 text-sm sm:grid-cols-2"><p>E-mail: {u.email}</p><p>Phone: {u.phone || "—"}</p><p>Address: {u.address || "—"}</p>{u.businessName && <p>Business: {u.businessName}</p>}{u.businessDescription && <p className="sm:col-span-2">{u.businessDescription}</p>}</section>
      {u.role === "manager" && <section className="panel"><h2 className="mb-2 text-lg font-semibold">Packages ({data.packages.length})</h2><ul className="text-sm">{data.packages.map((p) => <li key={p._id} className="py-1"><Link className="link" href={`/dashboard/admin/packages/${p._id}`}>{p.name}</Link> · {bdt(p.pricePerPerson)}</li>)}</ul></section>}
      <section className="panel"><h2 className="mb-2 text-lg font-semibold">Bookings ({data.bookings.length})</h2>
        <ul className="divide-y divide-base-300 text-sm">{data.bookings.map((b) => <li key={b._id} className="flex flex-wrap items-center justify-between gap-2 py-2"><Link className="link" href={`/dashboard/admin/bookings/${b._id}`}>{b.code} · {b.packageSnapshot.name}</Link><span className="flex gap-2">{date(b.eventDate)} · {bdt(b.totalAmount)} <Status value={b.status} /></span></li>)}</ul>
      </section>
    </div>
  );
}
