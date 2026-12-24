import Link from "next/link";

export const Logo = ({ light }: { light?: boolean }) => (
  <Link href="/" className="flex items-center gap-2">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/logo.svg" alt="" className={`size-9 ${light ? "rounded-xl ring-1 ring-white/30" : ""}`} />
    <span className={`font-display text-2xl font-semibold ${light ? "text-neutral-content" : "text-primary"}`}>
      Cater<span className="text-accent">Pro</span>
    </span>
  </Link>
);
