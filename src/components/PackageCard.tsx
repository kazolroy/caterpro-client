"use client";
import Link from "next/link";
import { Star, Users } from "lucide-react";
import type { Pkg } from "@/lib/types";
import { bdt } from "@/lib/format";
import { Img } from "./ui";

export function PackageCard({ pkg }: { pkg: Pkg }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Img src={pkg.images[0]} alt={pkg.name} className="size-full transition duration-500 group-hover:scale-105" />
        <span className="badge badge-accent absolute left-3 top-3 font-semibold">{pkg.category?.name}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-1 text-lg font-semibold">{pkg.name}</h3>
        <p className="line-clamp-2 min-h-10 text-sm text-base-content/70">{pkg.shortDescription}</p>
        <p className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1"><Users className="size-3.5" />Min {pkg.minGuests} guests</span>
          {!!pkg.reviewCount && <span className="flex items-center gap-1"><Star className="size-3.5 fill-accent text-accent" />{pkg.rating?.toFixed(1)} ({pkg.reviewCount})</span>}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-base-300 pt-3">
          <p className="whitespace-nowrap"><span className="font-display text-xl font-semibold text-primary">{bdt(pkg.pricePerPerson)}</span><span className="text-xs"> / person</span></p>
          <Link href={`/packages/${pkg._id}`} className="btn btn-primary btn-sm">View Details</Link>
        </div>
      </div>
    </article>
  );
}
