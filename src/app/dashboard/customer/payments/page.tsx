"use client";
import Link from "next/link";
import { Empty, ErrorBox, PageTitle, Spinner, Status } from "@/components/ui";
import { useApi } from "@/lib/api";
import { bdt, dateTime } from "@/lib/format";
import type { Txn } from "@/lib/types";

export default function Page() {
  const { data, loading, error, reload } = useApi<Txn[]>("/customer/payments");
  return (
    <>
      <PageTitle title="Payment history" />
      {loading ? <Spinner /> : error ? <ErrorBox message={error} retry={reload} /> : !data?.length ? <Empty title="No payments yet" text="You pay after an event is completed." /> : (
        <div className="panel overflow-x-auto p-0"><table className="table"><thead><tr><th>Transaction ID</th><th>Booking</th><th>Package</th><th>Amount</th><th>Method</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>{data.map((t) => <tr key={t._id}><td className="font-mono text-xs">{t.tranId}</td><td><Link className="link link-primary" href={`/dashboard/customer/bookings/${t.bookingId}`}>{t.booking?.code}</Link></td><td>{t.booking?.packageSnapshot.name}</td><td>{bdt(t.amount)}</td><td>{t.method}</td><td className="whitespace-nowrap">{dateTime(t.createdAt)}</td><td><Status value={t.status} /></td></tr>)}</tbody>
        </table></div>
      )}
    </>
  );
}
