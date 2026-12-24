"use client";
import { useState } from "react";
import Link from "next/link";
import { useApi } from "@/lib/api";
import { bdt, date, label } from "@/lib/format";
import type { Booking, Paged, Person, Role } from "@/lib/types";
import { BookingActions } from "./BookingActions";
import { Empty, ErrorBox, Pagination, Payment, Spinner, Status } from "./ui";

const statuses = ["pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"];
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
const phase = (b: Booking) => b.status === "completed" ? "Completed" : b.status === "in_progress" || b.eventDate.slice(0, 10) <= today() ? "Ongoing" : "Upcoming";

/** One table for all three roles and the manager's events view. */
export function BookingTable({ role, events }: { role: Role; events?: boolean }) {
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const query = new URLSearchParams({ ...filters, page: String(page), ...(events ? { group: "events" } : {}) });
  [...query].forEach(([k, v]) => !v && query.delete(k));
  const { data, loading, error, reload } = useApi<Paged<Booking>>(`/${role}/bookings?${query}`);
  const managers = useApi<Paged<Person>>(role === "admin" ? "/admin/users?role=manager&limit=50" : null);
  const set = (k: string, v: string) => { setFilters({ ...filters, [k]: v }); setPage(1); };
  const select = (k: string, all: string, options: string[]) => (
    <select aria-label={all} className="select select-sm w-full sm:w-44" value={filters[k] ?? ""} onChange={(e) => set(k, e.target.value)}>
      <option value="">{all}</option>{options.map((o) => <option key={o} value={o}>{k === "issues" ? "Open issues only" : label(o)}</option>)}
    </select>
  );
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {select("status", events ? "All events" : "All statuses", events ? statuses.slice(1, 5) : statuses)}
        {role === "admin" && (
          <>
            <input aria-label="Search by customer name" className="input input-sm w-full sm:w-52" placeholder="Search customer name" value={filters.search ?? ""} onChange={(e) => set("search", e.target.value)} />
            <select aria-label="Manager" className="select select-sm w-full sm:w-44" value={filters.managerId ?? ""} onChange={(e) => set("managerId", e.target.value)}>
              <option value="">All managers</option>{managers.data?.items.map((m) => <option key={m._id} value={m._id}>{m.businessName || m.name}</option>)}
            </select>
            <input aria-label="Event date" type="date" className="input input-sm w-full sm:w-40" value={filters.date ?? ""} onChange={(e) => set("date", e.target.value)} />
            {select("paymentStatus", "All payments", ["pending", "paid", "failed", "refunded"])}
            {select("issues", "All bookings", ["open"])}
            <button className="btn btn-sm btn-ghost" onClick={() => { setFilters({}); setPage(1); }}>Clear</button>
          </>
        )}
      </div>
      {loading && !data ? <Spinner /> : error ? <ErrorBox message={error} retry={reload} /> : !data?.items.length ? <Empty title="No bookings found" text="Bookings will appear here." /> : (
        <div className="panel overflow-x-auto p-0">
          <table className="table">
            <thead><tr><th>Reference</th>{role !== "customer" && <th>Customer</th>}<th>Package</th><th>Event</th>{role !== "customer" && <th className="hidden 2xl:table-cell">Location</th>}<th>Guests</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {data.items.map((b) => (
                <tr key={b._id} className="hover:bg-base-200">
                  <td className="whitespace-nowrap font-semibold">{b.code}{b.issue?.status === "open" && <span className="badge badge-error badge-xs ml-1">Issue</span>}</td>
                  {role !== "customer" && <td>{b.customer?.name}</td>}
                  <td>{b.packageSnapshot.name}</td>
                  <td className="whitespace-nowrap">{date(b.eventDate)}<br /><span className="text-xs opacity-60">{b.eventType}{events && ` · ${phase(b)}`}</span></td>
                  {role !== "customer" && <td className="hidden max-w-48 truncate 2xl:table-cell" title={b.location}>{b.location}</td>}
                  <td>{b.guestCount}</td><td className="whitespace-nowrap">{bdt(b.totalAmount)}</td>
                  <td><Payment booking={b} /></td><td><Status value={b.status} /></td>
                  <td><div className="flex items-center gap-2 whitespace-nowrap"><Link className="btn btn-xs btn-outline btn-primary" href={`/dashboard/${role}/bookings/${b._id}`}>{role === "customer" && b.status === "completed" && ["pending", "failed"].includes(b.paymentStatus) ? "View & pay" : "View"}</Link><BookingActions booking={b} role={role} done={reload} /></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onPage={setPage} />}
    </>
  );
}
