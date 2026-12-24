import { DashboardShell } from "@/components/DashboardShell";
import { requireSession } from "@/lib/session";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { user } = await requireSession(["customer"]);
  return <DashboardShell user={{ name: user.name, email: user.email, image: user.image, role: "customer" }}>{children}</DashboardShell>;
}
