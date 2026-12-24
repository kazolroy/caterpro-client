"use client";
import { Bars, Recent, StatGrid, Statuses } from "@/components/Stats";
import { ErrorBox, PageTitle, Spinner } from "@/components/ui";
import { useApi } from "@/lib/api";
import { bdt } from "@/lib/format";
import type { Booking } from "@/lib/types";

type Data = { packages: number; bookings: number; confirmed: number; completed: number; revenue: number; awaiting: number; successful: number; rating: number | null; reviewCount: number;
  monthly: { month: string; revenue: number }[]; statuses: { status: string; count: number }[]; popular: { name: string; bookings: number }[]; recent: Booking[] };

export default function Page() {
  const { data, loading, error, reload } = useApi<Data>("/manager/stats");
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorBox message={error || "No data"} retry={reload} />;
  return (
    <div className="space-y-6">
      <PageTitle title="Overview" text={data.reviewCount ? `Average rating ${data.rating?.toFixed(1)} from ${data.reviewCount} review(s)` : undefined} />
      <StatGrid items={[["Total Catering Packages", data.packages], ["Total Booking Requests", data.bookings], ["Confirmed Bookings", data.confirmed], ["Completed Events", data.completed], ["Total Revenue", bdt(data.revenue)], ["Completed Events Awaiting Payment", data.awaiting]]} />
      <h2 className="text-xl font-semibold">Payment &amp; revenue overview</h2>
      <StatGrid items={[["Total Revenue Received", bdt(data.revenue)], ["Successful Transactions", data.successful]]} />
      <div className="grid gap-6 xl:grid-cols-3">
        <Bars title="Monthly revenue" data={data.monthly} x="month" y="revenue" money />
        <Statuses data={data.statuses} />
        <Bars title="Most popular packages" data={data.popular} x="name" y="bookings" />
      </div>
      <Recent items={data.recent} base="/dashboard/manager/bookings" />
    </div>
  );
}
