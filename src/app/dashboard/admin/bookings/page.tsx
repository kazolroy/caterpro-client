import { BookingTable } from "@/components/BookingTable";
import { PageTitle } from "@/components/ui";

export default function Page() {
  return <><PageTitle title="All bookings" /><BookingTable role="admin" /></>;
}
