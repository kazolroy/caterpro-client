"use client";
import { useState } from "react";
import Link from "next/link";
import { ErrorBox, PageTitle, Spinner } from "@/components/ui";
import { useApi } from "@/lib/api";
import type { Booking, Paged } from "@/lib/types";

export default function Page() {
  const { data, loading, error, reload } = useApi<Paged<Booking>>("/manager/bookings?group=events&limit=50");
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), 1)); });
  if (loading) return <Spinner />;
  if (error) return <ErrorBox message={error} retry={reload} />;
  const y = month.getUTCFullYear(), m = month.getUTCMonth();
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const move = (n: number) => setMonth(new Date(Date.UTC(y, m + n, 1)));
  const on = (day: number) => data?.items.filter((b) => b.eventDate.slice(0, 10) === `${y}-${String(m + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`) ?? [];
  return (
    <>
      <PageTitle title="Event calendar" action={
        <div className="join"><button className="btn btn-sm join-item" onClick={() => move(-1)} aria-label="Previous month">‹</button><span className="btn btn-sm join-item w-40">{month.toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}</span><button className="btn btn-sm join-item" onClick={() => move(1)} aria-label="Next month">›</button></div>
      } />
      <div className="panel overflow-x-auto"><div className="grid min-w-[42rem] grid-cols-7 gap-1 text-xs">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <b key={d} className="p-2">{d}</b>)}
        {Array.from({ length: month.getUTCDay() }, (_, i) => <span key={`x${i}`} />)}
        {Array.from({ length: days }, (_, i) => (
          <div key={i} className="min-h-24 min-w-0 rounded-field border border-base-300 p-1">
            <span className="opacity-60">{i + 1}</span>
            {on(i + 1).map((b) => <Link key={b._id} href={`/dashboard/manager/bookings/${b._id}`} className="mt-1 block truncate rounded bg-primary px-1 py-0.5 text-primary-content">{b.eventTime} {b.packageSnapshot.name}</Link>)}
          </div>
        ))}
      </div></div>
    </>
  );
}
