import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getReadyAuth } from "./auth";
import type { Role } from "./types";

/** Server-side guard, so a refresh on a private route never bounces a logged-in user. */
export async function requireSession(roles?: Role[]) {
  const auth = await getReadyAuth();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.status === "inactive" || (roles && !roles.includes(session.user.role as Role))) redirect("/unauthorized");
  return session;
}
