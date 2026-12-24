"use client";
import { useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { Modal } from "./ui";

/** A button that calls the API, optionally after confirmation and/or a typed reason. */
export function ActionButton({ path, method = "PATCH", body, confirm, reason, done, className = "btn btn-sm", children }: {
  path: string; method?: string; body?: Record<string, unknown>; confirm?: string; reason?: { field: string; label: string };
  done?: () => void; className?: string; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const run = async () => {
    setBusy(true);
    try {
      const res = await api<{ message?: string }>(path, { method, body: reason ? { ...body, [reason.field]: text } : body });
      toast.success(res.message || "Updated successfully");
      setOpen(false);
      setText("");
      done?.();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" className={className} disabled={busy} onClick={() => (confirm || reason ? setOpen(true) : run())}>
        {busy && <span className="loading loading-spinner loading-xs" />}
        {children}
      </button>
      <Modal open={open} title="Please confirm" onClose={() => setOpen(false)}>
        <form className="whitespace-normal text-left font-normal" onSubmit={(e) => { e.preventDefault(); run(); }}>
          {confirm && <p className="mb-3 text-sm">{confirm}</p>}
          {reason && (
            <label className="field">{reason.label}
              <textarea className="textarea" required minLength={reason.field === "message" ? 10 : 5} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
            </label>
          )}
          <div className="modal-action">
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Go back</button>
            <button className="btn btn-primary" disabled={busy}>{busy ? "Working..." : "Confirm"}</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
