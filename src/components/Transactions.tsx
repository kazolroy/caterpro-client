"use client";
import { useState } from "react";
import { bdt, dateTime } from "@/lib/format";
import type { Txn } from "@/lib/types";
import { ActionButton } from "./actions";
import { Empty, Modal, Status } from "./ui";

export function TransactionTable({ items, admin, done }: { items: Txn[]; admin?: boolean; done?: () => void }) {
  const [view, setView] = useState<Txn | null>(null);
  if (!items.length) return <Empty title="No transactions" />;
  return (
    <>
      <div className="panel overflow-x-auto p-0"><table className="table">
        <thead><tr><th>Transaction ID</th><th>Customer</th>{admin && <th>Caterer</th>}<th>Amount</th><th>Method</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{items.map((t) => (
          <tr key={t._id}>
            <td className="font-mono text-xs">{t.tranId}</td><td>{t.customer?.name}</td>{admin && <td>{t.manager?.businessName || t.manager?.name}</td>}
            <td className="whitespace-nowrap">{bdt(t.amount)}</td><td>{t.method}</td><td><Status value={t.status} /></td>
            <td><div className="flex gap-2"><button className="btn btn-xs btn-outline btn-primary" onClick={() => setView(t)}>Details</button>
              {admin && t.status === "paid" && <ActionButton path={`/admin/transactions/${t._id}/refund`} confirm="Only do this after issuing the refund in the SSLCommerz merchant panel." reason={{ field: "note", label: "Refund reference / note" }} done={done} className="btn btn-xs btn-error btn-outline">Mark refunded</ActionButton>}
            </div></td>
          </tr>
        ))}</tbody>
      </table></div>
      <Modal open={!!view} title="Transaction details" onClose={() => setView(null)}>
        {view && (
          <>
            <dl className="space-y-2 text-sm">
              {[["Transaction ID", view.tranId], ["Booking", `${view.booking?.code} · ${view.booking?.packageSnapshot.name}`], ["Customer", `${view.customer?.name} (${view.customer?.email})`], ["Amount", bdt(view.amount)], ["Method", view.method], ["Bank reference", view.bankTranId || "—"], ["Status", view.status], ["Created", dateTime(view.createdAt)], ["Note", view.note || "—"]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="opacity-60">{k}</dt><dd className="break-all text-right">{v}</dd></div>
              ))}
            </dl>
            <div className="modal-action"><button className="btn" onClick={() => setView(null)}>Close</button></div>
          </>
        )}
      </Modal>
    </>
  );
}

export const Awaiting = ({ items }: { items: { _id: string; code: string; totalAmount: number; customer?: { name: string } }[] }) => (
  <section className="panel"><h2 className="mb-3 text-lg font-semibold">Completed bookings awaiting payment</h2>
    {!items.length ? <p className="text-sm opacity-70">Nothing outstanding.</p> : (
      <ul className="divide-y divide-base-300">{items.map((b) => <li key={b._id} className="flex flex-wrap justify-between gap-2 py-2 text-sm"><span><b>{b.code}</b> · {b.customer?.name}</span><span className="font-semibold text-secondary">{bdt(b.totalAmount)}</span></li>)}</ul>
    )}
  </section>
);
