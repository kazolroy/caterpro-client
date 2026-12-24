"use client";
import { StatGrid } from "@/components/Stats";
import { Awaiting, TransactionTable } from "@/components/Transactions";
import { ErrorBox, PageTitle, Spinner } from "@/components/ui";
import { useApi } from "@/lib/api";
import { bdt } from "@/lib/format";
import type { Booking, Txn } from "@/lib/types";

export default function Page() {
  const { data, loading, error, reload } = useApi<{ transactions: Txn[]; awaiting: Booking[]; received: number; pending: number }>("/manager/payments");
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorBox message={error || "No data"} retry={reload} />;
  return (
    <div className="space-y-6">
      <PageTitle title="Payments & revenue" text="Statuses change only after server-side gateway verification." />
      <StatGrid items={[["Total Received Revenue", bdt(data.received)], ["Pending Payments", bdt(data.pending)]]} />
      <Awaiting items={data.awaiting} />
      <TransactionTable items={data.transactions} />
    </div>
  );
}
