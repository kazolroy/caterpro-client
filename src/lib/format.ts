export const bdt = (n: number) => `৳${(n ?? 0).toLocaleString("en-BD")}`;
export const date = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });
export const dateTime = (d: string) => new Date(d).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
export const label = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
export const tomorrow = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date(Date.now() + 86400000));
/** Human payment state, including the required "Awaiting Payment". */
export const paymentLabel = (b: { status: string; paymentStatus: string }) =>
  b.paymentStatus === "paid" || b.paymentStatus === "refunded" ? label(b.paymentStatus)
  : b.status === "completed" ? (b.paymentStatus === "failed" ? "Failed · Awaiting Payment" : "Awaiting Payment")
  : b.status === "cancelled" || b.status === "rejected" ? "Not applicable" : "Pending · not due yet";
