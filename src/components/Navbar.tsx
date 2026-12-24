"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { Logo } from "./Logo";
import { UserMenu } from "./UserMenu";

const links = [["/", "Home"], ["/packages", "Catering Services"], ["/about", "About Us"], ["/contact", "Contact"]];

export function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { data, isPending } = useSession();
  const all = data ? [...links, [`/dashboard/${data.user.role || "customer"}`, "Dashboard"]] : links;
  const items = all.map(([href, text]) => (
    <li key={href}>
      <Link href={href} onClick={() => setOpen(false)} aria-current={path === href ? "page" : undefined}
        className={`block rounded-field px-3 py-2 font-medium transition hover:bg-base-200 ${path === href ? "text-secondary" : ""}`}>{text}</Link>
    </li>
  ));
  const guest = (
    <>
      <Link href="/login" className="btn btn-ghost btn-sm">Login</Link>
      <Link href="/register" className="btn btn-primary btn-sm">Register</Link>
    </>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100/95 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Logo />
        <ul className="hidden items-center gap-1 lg:flex">{items}</ul>
        <div className="flex items-center gap-2">
          {isPending ? <span className="skeleton size-10 rounded-full" /> : data ? <UserMenu user={data.user} /> : <div className="hidden gap-2 sm:flex">{guest}</div>}
          <button className="btn btn-ghost btn-square lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-base-300 bg-base-100 lg:hidden">
          <ul className="wrap py-3">{items}</ul>
          {!data && !isPending && <div className="wrap flex gap-2 pb-4 sm:hidden" onClick={() => setOpen(false)}>{guest}</div>}
        </nav>
      )}
    </header>
  );
}
