"use client";
import Link from "next/link";
import toast from "react-hot-toast";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./Logo";

const socials: [string, string, string][] = [
  ["Facebook", "https://facebook.com", "M11 19v-8h3l.4-3H11V6.2c0-.9.3-1.5 1.6-1.5H14.5V2.1C14.2 2 13.300 2 12.300 2 10.100 2 8 3.300 8 5.900V8H5.500v3H8v8z"],
  ["X", "https://x.com", "M2 2h4.500l4 5.500L15.300 2H17l-5.700 6.500L18 18h-4.500l-4.300-5.900L4 18H2.300l6.100-7z"],
  ["Instagram", "https://instagram.com", "M6 2h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4zm4 4.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zm4.500-2a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"],
];

export function Footer() {
  return (
    <footer className="bg-neutral text-neutral-content">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="text-sm opacity-80">Discover trusted caterers, see every dish up front and pay only after your event is served.</p>
          <div className="flex gap-2">
            {socials.map(([name, href, d]) => (
              <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name} className="btn btn-circle btn-sm border-white/20 bg-transparent text-neutral-content hover:bg-accent hover:text-accent-content">
                <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" fillRule="evenodd"><path d={d} /></svg>
              </a>
            ))}
          </div>
        </div>
        <nav>
          <h2 className="mb-3 text-lg">Quick links</h2>
          <ul className="space-y-2 text-sm opacity-85">
            {[["/", "Home"], ["/packages", "Catering Services"], ["/about", "About Us"], ["/contact", "Contact"], ["/partner", "Become a Partner"]].map(([href, text]) => (
              <li key={href}><Link href={href} className="hover:text-accent">{text}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 text-lg">Contact</h2>
          <ul className="space-y-3 text-sm opacity-85">
            <li className="flex gap-2"><MapPin className="size-4 shrink-0" />Road 27, Dhanmondi, Dhaka 1209</li>
            <li className="flex gap-2"><Phone className="size-4 shrink-0" /><a href="tel:+8801700000000">+880 1700-000000</a></li>
            <li className="flex gap-2"><Mail className="size-4 shrink-0" /><a href="mailto:hello@caterpro.com">hello@caterpro.com</a></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-lg">Newsletter</h2>
          <p className="mb-3 text-sm opacity-85">Seasonal menus and event tips.</p>
          <form className="join w-full" onSubmit={(e) => { e.preventDefault(); e.currentTarget.reset(); toast.success("Thanks for subscribing!"); }}>
            <input type="email" required aria-label="E-mail address" placeholder="you@email.com" className="input join-item w-full text-base-content" />
            <button className="btn btn-accent join-item">Subscribe</button>
          </form>
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-xs opacity-70">© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
    </footer>
  );
}
