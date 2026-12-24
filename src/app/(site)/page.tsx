import Link from "next/link";
import { CalendarCheck, ClipboardList, Lock, PartyPopper, Receipt, Search, ShieldCheck, SlidersHorizontal, Tag } from "lucide-react";
import { Categories, Featured, Testimonials } from "@/components/home/Featured";
import { Hero } from "@/components/home/Hero";
import { Reveal } from "@/components/ui";

const steps = [
  { Icon: Search, title: "Explore catering packages", text: "Compare menus, prices and minimum guests." },
  { Icon: ClipboardList, title: "Submit your event requirements", text: "Share date, venue, guests and special requests." },
  { Icon: CalendarCheck, title: "Confirm your quotation", text: "Your total is calculated instantly; the caterer confirms availability." },
  { Icon: PartyPopper, title: "Enjoy your event", text: "Pay the full amount only after the food is served." },
];
const reasons = [
  { Icon: ShieldCheck, title: "Verified Catering Partners", text: "Every caterer is approved by our admin team." },
  { Icon: SlidersHorizontal, title: "Flexible Catering Packages", text: "Options from intimate dinners to grand weddings." },
  { Icon: Tag, title: "Transparent Pricing", text: "One fixed price per person, no hidden charges." },
  { Icon: Receipt, title: "Easy Booking Management", text: "Track every request and event from your dashboard." },
  { Icon: Lock, title: "Secure Online Payments", text: "Verified SSLCommerz checkout after service." },
];

export default function Home() {
  return (
    <>
      <Hero />
      <Featured />
      <section className="bg-primary py-16 text-primary-content">
        <div className="wrap">
          <h2 className="mb-10 text-3xl font-semibold">How CaterPro works</h2>
          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 0.1}>
                  <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-accent text-accent-content"><Icon /></span>
                  <h3 className="text-lg font-semibold">{i + 1}. {title}</h3>
                  <p className="mt-1 text-sm opacity-80">{text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Categories />
      <section className="wrap py-16">
        <h2 className="mb-8 text-3xl font-semibold">Why choose CaterPro?</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {reasons.map(({ Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.06} className="h-full">
              <div className="panel h-full transition hover:-translate-y-1 hover:shadow-md">
                <Icon className="mb-3 size-8 text-secondary" />
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-base-content/70">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <Testimonials />
      <section className="wrap py-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-box bg-accent p-8 text-accent-content md:flex-row md:items-center md:p-12">
          <div>
            <h2 className="text-3xl font-semibold">Run a catering business?</h2>
            <p className="mt-2 max-w-xl">Publish your packages, manage requests and get paid through one dashboard.</p>
          </div>
          <Link href="/partner" className="btn btn-primary">Become a Catering Partner</Link>
        </div>
      </section>
    </>
  );
}
