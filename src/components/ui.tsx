"use client";
import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { AlertTriangle, Inbox } from "lucide-react";
import { label, paymentLabel } from "@/lib/format";

export function Img({ src, alt, className = "", eager }: { src?: string | null; alt: string; className?: string; eager?: boolean }) {
  const fallback = (el: HTMLImageElement) => { if (!el.src.endsWith("/logo.svg")) el.src = "/logo.svg"; };
  return (
    // Plain img: catering managers may paste images from any host.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src || "/logo.svg"} alt={alt} loading={eager ? "eager" : "lazy"} referrerPolicy="no-referrer" className={`bg-base-300 object-cover ${className}`}
      // The ref also catches images that failed before React hydrated.
      ref={(el) => { if (el?.complete && el.naturalWidth === 0 && el.loading !== "lazy") fallback(el); }}
      onError={(e) => fallback(e.currentTarget)} />
  );
}
export const Spinner = ({ text = "Loading..." }) => (
  <div className="flex min-h-48 flex-col items-center justify-center gap-3" role="status">
    <span className="loading loading-spinner loading-lg text-primary" />
    <p className="text-sm text-base-content/70">{text}</p>
  </div>
);
export const CardSkeletons = ({ count = 6 }) => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
    {Array.from({ length: count }, (_, i) => <div key={i} className="skeleton h-96" />)}
  </div>
);
export const Empty = ({ title, text, action }: { title: string; text?: string; action?: ReactNode }) => (
  <div className="panel flex flex-col items-center gap-2 py-12 text-center">
    <Inbox className="size-10 text-accent" />
    <h3 className="text-lg font-semibold">{title}</h3>
    {text && <p className="max-w-md text-sm text-base-content/70">{text}</p>}
    {action}
  </div>
);
export const ErrorBox = ({ message, retry }: { message: string; retry?: () => void }) => (
  <div className="panel flex flex-col items-center gap-3 py-10 text-center" role="alert">
    <AlertTriangle className="size-10 text-error" />
    <p>{message}</p>
    <div className="flex gap-2">
      {retry && <button className="btn btn-primary btn-sm" onClick={retry}>Try again</button>}
      <Link href="/" className="btn btn-ghost btn-sm">Back to home</Link>
    </div>
  </div>
);
export const Reveal = ({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.45, delay }}>
    {children}
  </motion.div>
);
const tones: Record<string, string> = {
  pending: "badge-warning", confirmed: "badge-info", preparation: "badge-info", in_progress: "badge-accent", completed: "badge-success",
  rejected: "badge-error", cancelled: "badge-error", paid: "badge-success", failed: "badge-error", refunded: "badge-neutral", active: "badge-success", inactive: "badge-error",
};
export const Status = ({ value }: { value: string }) => <span className={`badge badge-sm whitespace-nowrap ${tones[value] ?? "badge-ghost"}`}>{label(value)}</span>;
export const Payment = ({ booking }: { booking: { status: string; paymentStatus: string } }) => {
  const text = paymentLabel(booking);
  const tone = booking.paymentStatus === "paid" ? "badge-success" : text.includes("Awaiting") ? "badge-warning" : "badge-ghost";
  return <span className={`badge badge-sm whitespace-nowrap ${tone}`}>{text}</span>;
};
export function Modal({ open, title, onClose, children, wide }: { open: boolean; title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    if (!open) ref.current?.close();
  }, [open]);
  return (
    <dialog ref={ref} className="modal" onClose={onClose}>
      {open && (
        <div className={`modal-box ${wide ? "max-w-3xl" : ""}`}>
          <h3 className="mb-4 text-xl font-semibold">{title}</h3>
          {children}
        </div>
      )}
    </dialog>
  );
}
export const PageTitle = ({ title, text, action }: { title: string; text?: string; action?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
      {text && <p className="mt-1 text-sm text-base-content/70">{text}</p>}
    </div>
    {action}
  </div>
);
export const Pagination = ({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) =>
  pages > 1 ? (
    <nav className="mt-6 flex items-center justify-center gap-3" aria-label="Pagination">
      <button className="btn btn-sm btn-outline btn-primary" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <span className="text-sm">Page {page} of {pages}</span>
      <button className="btn btn-sm btn-outline btn-primary" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </nav>
  ) : null;
