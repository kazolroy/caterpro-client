import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";

export default async function DashboardIndex() {
  const { user } = await requireSession();
  redirect(`/dashboard/${user.role || "customer"}`);
}
