"use client";
import Link from "next/link";
import { Bars, StatGrid, Statuses } from "@/components/Stats";
import { ErrorBox, PageTitle, Spinner } from "@/components/ui";
import { useApi } from "@/lib/api";
import { bdt, date } from "@/lib/format";

type Data = { customers: number; managers: number; packages: number; bookings: number; completed: number; revenue: number; awaiting: number; awaitingAmount: number;
  monthly: { month: string; revenue: number }[]; statuses: { status: string; count: number }[]; popular: { name: string; bookings: number }[]; byManager: { name: string; bookings: number }[];
  awaitingList: { _id: string; code: string; totalAmount: number; eventDate: string; packageSnapshot: { name: string } }[] };

export default function Page() {
  const { data, loading, error, reload } = useApi<Data>("/admin/stats");
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorBox message={error || "No data"} retry={reload} />;
  return (
    <div className="space-y-6">
      <PageTitle title="Platform overview" />
      <StatGrid items={[["Total Registered Customers", data.customers], ["Total Catering Managers", data.managers], ["Total Catering Packages", data.packages], ["Total Bookings", data.bookings], ["Total Completed Events", data.completed], ["Total Revenue Received", bdt(data.revenue)]]} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Bars title="Monthly revenue" data={data.monthly} x="month" y="revenue" money />
        <Statuses data={data.statuses} />
        <Bars title="Bookings per catering manager" data={data.byManager} x="name" y="bookings" />
        <Bars title="Most popular packages" data={data.popular} x="name" y="bookings" />
      </div>
      <section className="panel">
        <h2 className="mb-2 text-lg font-semibold">Awaiting payment: {data.awaiting} booking(s), {bdt(data.awaitingAmount)}</h2>
        <ul className="divide-y divide-base-300 text-sm">{data.awaitingList.map((b) => <li key={b._id} className="flex flex-wrap justify-between gap-2 py-2"><Link className="link" href={`/dashboard/admin/bookings/${b._id}`}>{b.code} · {b.packageSnapshot.name}</Link><span>{date(b.eventDate)} · {bdt(b.totalAmount)}</span></li>)}</ul>
      </section>
    </div>
  );
}
