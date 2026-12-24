import type { Booking, Role } from "@/lib/types";
import { ActionButton } from "./actions";

const next: Record<string, [string, string]> = { confirmed: ["preparation", "Start preparation"], preparation: ["in_progress", "Start service"], in_progress: ["completed", "Mark completed"] };

/** Buttons each role may use. The API enforces the same rules. */
export function BookingActions({ booking: b, role, done }: { booking: Booking; role: Role; done: () => void }) {
  if (role === "customer" && b.status === "pending")
    return <ActionButton path={`/customer/bookings/${b._id}/cancel`} confirm="Cancel this booking request?" done={done} className="btn btn-sm btn-error btn-outline">Cancel request</ActionButton>;
  if (role === "manager" && b.status === "pending")
    return (
      <div className="flex gap-2">
        <ActionButton path={`/manager/bookings/${b._id}/decision`} body={{ decision: "accept" }} confirm="Accept and confirm this booking?" done={done} className="btn btn-sm btn-primary">Accept</ActionButton>
        <ActionButton path={`/manager/bookings/${b._id}/decision`} body={{ decision: "reject" }} reason={{ field: "reason", label: "Reason for rejecting" }} done={done} className="btn btn-sm btn-error btn-outline">Reject</ActionButton>
      </div>
    );
  if (role === "manager" && next[b.status]) {
    const [status, text] = next[b.status];
    return <ActionButton path={`/manager/bookings/${b._id}/progress`} body={{ status }} confirm={`${text}? This cannot be undone.`} done={done} className="btn btn-sm btn-primary">{text}</ActionButton>;
  }
  if (role !== "admin") return null;
  const cancellable = b.paymentStatus !== "paid" && !["cancelled", "rejected"].includes(b.status);
  return (
    <div className="flex flex-wrap gap-2">
      {b.issue?.status === "open" && <ActionButton path={`/admin/bookings/${b._id}/issue`} reason={{ field: "resolution", label: "Resolution" }} done={done} className="btn btn-sm btn-primary">Resolve issue</ActionButton>}
      {cancellable && <ActionButton path={`/admin/bookings/${b._id}/cancel`} reason={{ field: "reason", label: "Why is this booking being cancelled?" }} done={done} className="btn btn-sm btn-error btn-outline">Cancel booking</ActionButton>}
    </div>
  );
}
