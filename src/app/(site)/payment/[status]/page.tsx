import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";

const views = {
  success: ["Payment successful", "Your payment was verified. Thank you for using CaterPro."],
  fail: ["Payment failed", "No verified payment was recorded. You can try again from your booking."],
  cancel: ["Payment cancelled", "You left the checkout. You can pay later from your booking."],
} as const;

export default async function PaymentResult({ params, searchParams }: { params: Promise<{ status: string }>; searchParams: Promise<{ tran?: string }> }) {
  const { status } = await params;
  const { tran } = await searchParams;
  if (!(status in views)) notFound();
  const [title, text] = views[status as keyof typeof views];
  return (
    <div className="wrap flex flex-col items-center py-20 text-center">
      {status === "success" ? <CheckCircle2 className="size-20 text-success" /> : <XCircle className="size-20 text-error" />}
      <h1 className="mt-4 text-3xl font-semibold">{title}</h1>
      <p className="mt-2 max-w-md">{text}</p>
      {tran && <p className="mt-2 text-xs opacity-60">Transaction: {tran}</p>}
      {/* The booking and history pages show the server's record, which is the source of truth. */}
      <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/dashboard/customer/bookings" className="btn btn-primary">My bookings</Link><Link href="/dashboard/customer/payments" className="btn btn-outline btn-primary">Payment history</Link></div>
    </div>
  );
}
