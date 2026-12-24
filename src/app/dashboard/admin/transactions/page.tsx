"use client";
import { useState } from "react";
import { StatGrid } from "@/components/Stats";
import { Awaiting, TransactionTable } from "@/components/Transactions";
import { ErrorBox, PageTitle, Spinner } from "@/components/ui";
import { useApi } from "@/lib/api";
import { bdt, label } from "@/lib/format";
import type { Booking, Txn } from "@/lib/types";

export default function Page() {
  const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useApi<{ items: Txn[]; totals: { _id: string; amount: number; count: number }[]; awaiting: Booking[] }>(`/admin/transactions?status=${status}`);
  if (loading && !data) return <Spinner />;
  if (error || !data) return <ErrorBox message={error || "No data"} retry={reload} />;
  const of = (s: string) => data.totals.find((t) => t._id === s);
  return (
    <div className="space-y-6">
      <PageTitle title="Transactions" />
      <StatGrid items={[["Platform Revenue", bdt(of("paid")?.amount ?? 0)], ["Successful", of("paid")?.count ?? 0], ["Pending", of("pending")?.count ?? 0], ["Failed", of("failed")?.count ?? 0], ["Refunded", of("refunded")?.count ?? 0]]} />
      <select aria-label="Filter by status" className="select select-sm w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>{["paid", "pending", "failed", "refunded"].map((s) => <option key={s} value={s}>{label(s)}</option>)}
      </select>
      <TransactionTable items={data.items} admin done={reload} />
      <Awaiting items={data.awaiting} />
    </div>
  );
}
