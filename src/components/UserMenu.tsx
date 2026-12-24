"use client";
import Link from "next/link";
import toast from "react-hot-toast";
import { LayoutDashboard, LogOut, User } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { Img } from "./ui";

export async function logout() {
  const { error } = await authClient.signOut();
  if (error) return void toast.error("Could not log out. Try again.");
  clearToken();
  window.location.href = "/";
}

export function UserMenu({ user }: { user: { name: string; image?: string | null; role?: string | null } }) {
  const home = `/dashboard/${user.role || "customer"}`;
  const close = () => (document.activeElement as HTMLElement | null)?.blur();
  return (
    <div className="dropdown dropdown-end">
      <button tabIndex={0} className="btn btn-ghost btn-circle" aria-label="Account menu">
        {user.image ? <Img src={user.image} alt={user.name} className="size-10 rounded-full" /> : (
          <span className="grid size-10 place-items-center rounded-full bg-primary font-semibold text-primary-content">{user.name[0]?.toUpperCase()}</span>
        )}
      </button>
      <ul tabIndex={0} className="menu dropdown-content z-50 mt-2 w-56 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg">
        <li className="menu-title truncate">{user.name}</li>
        <li><Link href={home} onClick={close}><LayoutDashboard className="size-4" />Dashboard</Link></li>
        <li><Link href={`${home}/profile`} onClick={close}><User className="size-4" />Profile</Link></li>
        <li><button onClick={logout}><LogOut className="size-4" />Logout</button></li>
      </ul>
    </div>
  );
}
