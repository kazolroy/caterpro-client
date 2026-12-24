import { DashboardShell } from "@/components/DashboardShell";
import { requireSession } from "@/lib/session";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { user } = await requireSession(["admin"]);
  return <DashboardShell user={{ name: user.name, email: user.email, image: user.image, role: "admin" }}>{children}</DashboardShell>;
}
