import { BookingTable } from "@/components/BookingTable";
import { PageTitle } from "@/components/ui";

export default function Page() {
  return <><PageTitle title="Confirmed events" text="Move each event through Confirmed → Preparation → In Progress → Completed." /><BookingTable role="manager" events /></>;
}
