"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Banknote, CalendarDays, ClipboardList, CreditCard, Heart, LayoutDashboard, LogOut, Menu, Package, PartyPopper, Search, Store, Tags, User, Users } from "lucide-react";
import type { Role } from "@/lib/types";
import { Logo } from "./Logo";
import { NotificationBell } from "./NotificationBell";
import { logout, UserMenu } from "./UserMenu";

type Item = [string, string, typeof User];
const nav: Record<Role, Item[]> = {
  customer: [["", "Overview", LayoutDashboard], ["packages", "Explore Packages", Search], ["bookings", "My Bookings", ClipboardList], ["payments", "Payment History", CreditCard], ["wishlist", "Wishlist", Heart], ["profile", "Profile", User]],
  manager: [["", "Overview", LayoutDashboard], ["packages", "Packages", Package], ["bookings", "Booking Requests", ClipboardList], ["events", "Confirmed Events", PartyPopper], ["calendar", "Event Calendar", CalendarDays], ["payments", "Payments & Revenue", Banknote], ["profile", "Profile", User]],
  admin: [["", "Overview", LayoutDashboard], ["managers", "Catering Managers", Store], ["customers", "Customers", Users], ["packages", "Packages", Package], ["categories", "Categories", Tags], ["bookings", "All Bookings", ClipboardList], ["transactions", "Transactions", Banknote], ["profile", "Profile", User]],
};
const titles: Record<Role, string> = { customer: "Customer", manager: "Catering Manager", admin: "Admin" };

export function DashboardShell({ user, children }: { user: { name: string; email: string; image?: string | null; role: Role }; children: React.ReactNode }) {
  const path = usePathname();
  const base = `/dashboard/${user.role}`;
  const close = () => { const t = document.getElementById("side") as HTMLInputElement | null; if (t) t.checked = false; };
  return (
    <div className="drawer lg:drawer-open">
      <input id="side" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-base-300 bg-base-100 px-4 lg:px-8">
          <div className="flex items-center gap-2">
            <label htmlFor="side" className="btn btn-ghost btn-square lg:hidden" aria-label="Open sidebar"><Menu /></label>
            <p className="font-display text-base font-semibold sm:text-lg">{titles[user.role]} Dashboard</p>
          </div>
          <div className="flex items-center gap-1"><NotificationBell /><UserMenu user={user} /></div>
        </header>
        <main className="w-full min-w-0 flex-1 p-4 lg:p-8">{children}</main>
      </div>
      <div className="drawer-side z-40">
        <label htmlFor="side" className="drawer-overlay" aria-label="Close sidebar" />
        <aside className="flex min-h-full w-64 flex-col bg-neutral p-4 text-neutral-content">
          <Logo light />
          <ul className="menu mt-6 w-full flex-1 gap-1 p-0">
            {nav[user.role].map(([slug, text, Icon]) => {
              const href = slug ? `${base}/${slug}` : base;
              const active = slug ? path.startsWith(href) : path === base;
              return <li key={text}><Link href={href} onClick={close} className={active ? "bg-accent font-semibold text-accent-content hover:bg-accent" : ""}><Icon className="size-4" />{text}</Link></li>;
            })}
          </ul>
          <div className="border-t border-white/10 pt-3">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs opacity-70">{user.email}</p>
            <button onClick={logout} className="btn btn-sm mt-3 w-full border-white/20 bg-transparent text-neutral-content hover:bg-white/10"><LogOut className="size-4" />Logout</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
