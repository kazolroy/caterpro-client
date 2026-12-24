"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { CreditCard, Download } from "lucide-react";
import { api, useApi } from "@/lib/api";
import { downloadQuotation } from "@/lib/pdf";
import { bdt, date, dateTime, label } from "@/lib/format";
import type { Booking, Role } from "@/lib/types";
import { ActionButton } from "./actions";
import { BookingActions } from "./BookingActions";
import { MenuList } from "./MenuList";
import { ErrorBox, PageTitle, Payment, Spinner, Status } from "./ui";

const flow = ["pending", "confirmed", "preparation", "in_progress", "completed"];

function PayButton({ booking }: { booking: Booking }) {
  const [busy, setBusy] = useState(false);
  const pay = async () => {
    setBusy(true);
    try {
      const { url } = await api<{ url: string }>(`/payments/init/${booking._id}`, { method: "POST" });
      window.location.href = url;
    } catch (e) {
      toast.error((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <button className="btn btn-accent" disabled={busy} onClick={pay}>
      {busy ? <span className="loading loading-spinner loading-sm" /> : <CreditCard className="size-4" />}
      {busy ? "Opening secure checkout..." : `Pay ${bdt(booking.totalAmount)}`}
    </button>
  );
}

function ReviewForm({ id, done }: { id: string; done: () => void }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      toast.success((await api(`/bookings/${id}/review`, { method: "POST", body: { rating, comment } })).message);
      done();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };
  return (
    <form onSubmit={submit} className="panel grid gap-3">
      <h2 className="text-lg font-semibold">Review this catering service</h2>
      <label className="field">Rating<select className="select" value={rating} onChange={(e) => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 && "s"}</option>)}</select></label>
      <label className="field">Comment<textarea className="textarea" required minLength={10} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
      <button className="btn btn-primary">Submit review</button>
    </form>
  );
}

export function BookingDetails({ id, role }: { id: string; role: Role }) {
  const { data: b, loading, error, reload } = useApi<Booking>(`/bookings/${id}`);
  if (loading && !b) return <Spinner text="Loading booking..." />;
  if (error || !b) return <ErrorBox message={error || "Booking not found"} retry={reload} />;
  const stopped = b.status === "cancelled" || b.status === "rejected";
  const rows: [string, React.ReactNode][] = [
    ["Event type", b.eventType], ["Event date", `${date(b.eventDate)} · ${b.eventTime}`], ["Location", b.location], ["Guests", b.guestCount],
    ["Contact", b.contactPhone], ["Customer", `${b.customer?.name} (${b.customer?.email})`], ["Caterer", b.manager?.businessName || b.manager?.name],
    ["Special instructions", b.specialInstructions || "None"],
  ];
  return (
    <>
      <PageTitle title={`Booking ${b.code}`} text={`Requested ${dateTime(b.createdAt)}`} action={
        <div className="flex flex-wrap items-center gap-2">
          <Status value={b.status} /><Payment booking={b} />
          {!stopped && b.status !== "pending" && <button className="btn btn-sm btn-outline btn-primary" onClick={() => downloadQuotation(b)}><Download className="size-4" />Quotation PDF</button>}
        </div>
      } />
      {!stopped && (
        <div className="panel mb-6 overflow-x-auto">
          <ul className="steps w-full">
            {flow.map((s, i) => <li key={s} className={`step text-xs ${i <= flow.indexOf(b.status) ? "step-primary" : ""}`}>{label(s)}</li>)}
          </ul>
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="min-w-0 space-y-6 xl:col-span-2">
          <section className="panel"><h2 className="mb-3 text-lg font-semibold">Event details</h2>
            <dl className="grid gap-4 sm:grid-cols-2">{rows.map(([k, v]) => <div key={k}><dt className="text-xs uppercase text-base-content/60">{k}</dt><dd className="break-words">{v}</dd></div>)}</dl>
          </section>
          <section><h2 className="mb-1 text-lg font-semibold">{b.packageSnapshot.name}</h2><p className="mb-3 text-sm">{b.packageSnapshot.categoryName} · included menu</p><MenuList items={b.packageSnapshot.menuItems} /></section>
        </div>
        <aside className="space-y-4">
          <section className="panel">
            <h2 className="mb-3 text-lg font-semibold">Payment</h2>
            <p className="text-sm">{bdt(b.packageSnapshot.pricePerPerson)} × {b.guestCount} guests</p>
            <p className="font-display text-3xl font-semibold text-primary">{bdt(b.totalAmount)}</p>
            <div className="mt-3 flex flex-col gap-2">
              {role === "customer" && b.status === "completed" && ["pending", "failed"].includes(b.paymentStatus) && <PayButton booking={b} />}
              {role === "customer" && !stopped && b.status !== "completed" && <p className="text-xs">Payment opens once the caterer marks the event Completed.</p>}
              <BookingActions booking={b} role={role} done={reload} />
            </div>
            {!!b.transactions?.length && (
              <ul className="mt-4 space-y-2 border-t border-base-300 pt-3 text-xs">
                {b.transactions.map((t) => <li key={t._id} className="flex items-center justify-between gap-2"><span className="break-all">{t.tranId}<br />{dateTime(t.createdAt)} · {t.method}</span><Status value={t.status} /></li>)}
              </ul>
            )}
          </section>
          <section className="panel"><h2 className="mb-2 text-lg font-semibold">Timeline</h2>
            <ol className="space-y-2 text-sm">{b.history.map((h, i) => <li key={i}><span className="font-semibold">{label(h.status)}</span> — {dateTime(h.at)}{h.note && <span className="block text-xs opacity-70">{h.note}</span>}</li>)}</ol>
          </section>
          {b.issue && <section className="alert alert-warning alert-soft flex-col items-start text-sm"><b>Reported issue ({b.issue.status})</b><span>{b.issue.message}</span>{b.issue.resolution && <span>Resolution: {b.issue.resolution}</span>}</section>}
          {role === "customer" && (!b.issue || b.issue.status === "resolved") && <ActionButton path={`/customer/bookings/${id}/issue`} method="POST" reason={{ field: "message", label: "Describe the problem (min 10 characters)" }} done={reload} className="btn btn-ghost btn-sm">Report a problem</ActionButton>}
          {role === "customer" && b.status === "completed" && !b.review && <ReviewForm id={id} done={reload} />}
          {b.review && <section className="panel text-sm"><b>Review: <span className="text-accent">{"★".repeat(b.review.rating)}</span></b><p>{b.review.comment}</p></section>}
        </aside>
      </div>
    </>
  );
}
