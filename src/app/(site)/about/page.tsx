import type { Metadata } from "next";
import Link from "next/link";
import { Img } from "@/components/ui";

export const metadata: Metadata = { title: "About Us" };
const values = [
  ["For customers", "One place to compare packages, read every menu and keep track of your booking, instead of dozens of phone calls."],
  ["For caterers", "An organised dashboard for packages, requests, event schedules and payments."],
  ["Our promise", "Fixed per-person prices, approved partners and payment only after the service is delivered."],
];

export default function About() {
  return (
    <div className="wrap py-12">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-semibold text-primary">Feeding good moments</h1>
          <p className="mt-4 leading-relaxed">Booking food for a wedding or an office gathering should not mean calling ten businesses and guessing what you will get. CaterPro brings caterers and customers onto one platform with clear menus and honest prices.</p>
          <Link href="/packages" className="btn btn-primary mt-6">Browse packages</Link>
        </div>
        <Img src="https://images.unsplash.com/photo-1773409414133-9c5d141cb4c5?auto=format&fit=crop&w=1000&q=75" alt="Guests serving themselves at a buffet" className="aspect-video w-full rounded-box" />
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {values.map(([title, text]) => <div key={title} className="panel"><h2 className="text-xl font-semibold">{title}</h2><p className="mt-2 text-sm">{text}</p></div>)}
      </div>
    </div>
  );
}
