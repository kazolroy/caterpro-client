import { BookingTable } from "@/components/BookingTable";
import { PageTitle } from "@/components/ui";

export default function Page() {
  return <><PageTitle title="Booking requests" /><BookingTable role="manager" /></>;
}
