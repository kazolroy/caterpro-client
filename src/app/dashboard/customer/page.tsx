"use client";
import { Bars, Recent, StatGrid, Statuses } from "@/components/Stats";
import { ErrorBox, PageTitle, Spinner } from "@/components/ui";
import { useApi } from "@/lib/api";
import { bdt, label } from "@/lib/format";
import type { Booking } from "@/lib/types";

type Data = { total: number; pending: number; confirmed: number; completed: number; paid: number; due: number; statuses: { _id: string; count: number }[]; recent: Booking[] };

export default function Page() {
  const { data, loading, error, reload } = useApi<Data>("/customer/stats");
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorBox message={error || "No data"} retry={reload} />;
  return (
    <div className="space-y-6">
      <PageTitle title="Overview" />
      <StatGrid items={[["Total Bookings", data.total], ["Pending Requests", data.pending], ["Confirmed Bookings", data.confirmed], ["Completed Events", data.completed], ["Total Amount Paid", bdt(data.paid)], ["Awaiting Payment", bdt(data.due)]]} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Statuses data={data.statuses} />
        <Bars title="Bookings by status" data={data.statuses.map((s) => ({ status: label(s._id), bookings: s.count }))} x="status" y="bookings" />
      </div>
      <Recent items={data.recent} base="/dashboard/customer/bookings" />
    </div>
  );
}
