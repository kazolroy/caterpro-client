import { BookingDetails } from "@/components/BookingDetails";
import { requireSession } from "@/lib/session";
import type { Role } from "@/lib/types";

export const metadata = { title: "Booking / Quotation" };

export default async function Quotation({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireSession();
  return <div className="wrap py-10"><BookingDetails id={(await params).id} role={user.role as Role} /></div>;
}
