import { BookingDetails } from "@/components/BookingDetails";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <BookingDetails id={(await params).id} role="customer" />;
}
