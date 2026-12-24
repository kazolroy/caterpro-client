"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { Heart, Phone, Users } from "lucide-react";
import { MenuList } from "@/components/MenuList";
import { ErrorBox, Img, Spinner } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { bdt, date } from "@/lib/format";
import type { Pkg } from "@/lib/types";

type Review = { _id: string; rating: number; comment: string; createdAt: string; customer: { name: string } };

export default function PackageDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: pkg, loading, error, reload } = useApi<Pkg>(`/packages/${id}`, false);
  const reviews = useApi<Review[]>(`/packages/${id}/reviews`, false);
  const { data: session } = useSession();
  const [active, setActive] = useState(0);
  if (loading) return <Spinner text="Loading package..." />;
  if (error || !pkg) return <div className="wrap py-10"><ErrorBox message={error || "Package not found"} retry={reload} /></div>;

  const role = session?.user.role;
  const save = () => api<{ saved: boolean }>(`/wishlist/${id}`, { method: "POST" })
    .then((r) => toast.success(r.saved ? "Saved to wishlist" : "Removed from wishlist"))
    .catch((e: Error) => toast.error(e.message));
  return (
    <div className="wrap grid gap-8 py-10 lg:grid-cols-3">
      <div className="min-w-0 space-y-8 lg:col-span-2">
        <div>
          <Img src={pkg.images[active]} alt={pkg.name} className="aspect-video w-full rounded-box" />
          {pkg.images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto">
              {pkg.images.map((src, i) => (
                <button key={src} onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`} className={`shrink-0 rounded-field border-2 ${i === active ? "border-accent" : "border-transparent"}`}>
                  <Img src={src} alt="" className="h-20 w-28 rounded-field" />
                </button>
              ))}
            </div>
          )}
        </div>
        <section>
          <span className="badge badge-accent">{pkg.category?.name}</span>
          <h1 className="mt-2 text-4xl font-semibold">{pkg.name}</h1>
          <p className="mt-3 leading-relaxed">{pkg.description}</p>
        </section>
        <section>
          <h2 className="mb-4 text-2xl font-semibold">What&apos;s on the menu ({pkg.menuItems.length} items)</h2>
          <MenuList items={pkg.menuItems} />
        </section>
        {pkg.additionalInfo && <section className="panel"><h2 className="mb-2 text-xl font-semibold">Good to know</h2><p className="whitespace-pre-line text-sm">{pkg.additionalInfo}</p></section>}
        <section>
          <h2 className="mb-3 text-2xl font-semibold">Reviews</h2>
          {!reviews.data?.length ? <p className="text-sm text-base-content/70">No reviews yet.</p> : reviews.data.map((r) => (
            <div key={r._id} className="panel mb-3">
              <p className="font-semibold">{r.customer.name} <span className="text-accent">{"★".repeat(r.rating)}</span></p>
              <p className="text-sm">{r.comment}</p><p className="mt-1 text-xs opacity-60">{date(r.createdAt)}</p>
            </div>
          ))}
        </section>
      </div>
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="panel space-y-3">
          <p><span className="font-display text-4xl font-semibold text-primary">{bdt(pkg.pricePerPerson)}</span> / person</p>
          <p className="flex items-center gap-2 text-sm"><Users className="size-4" />Minimum {pkg.minGuests} guests</p>
          {role && role !== "customer" ? <p className="alert text-sm">Only customer accounts can book.</p> : (
            <Link href={`/book/${pkg._id}`} className="btn btn-primary w-full">Book This Package</Link>
          )}
          {role === "customer" && <button className="btn btn-outline btn-primary w-full" onClick={save}><Heart className="size-4" />Save / unsave</button>}
          <p className="text-xs text-base-content/60">No payment now. You pay after the event is completed.</p>
        </div>
        {pkg.manager && (
          <div className="panel">
            <h2 className="mb-3 text-lg font-semibold">Your caterer</h2>
            <div className="flex gap-3">
              <Img src={pkg.manager.businessImage || pkg.manager.image} alt={pkg.manager.businessName || pkg.manager.name} className="size-14 rounded-field" />
              <div><p className="font-semibold">{pkg.manager.businessName || pkg.manager.name}</p><p className="text-xs text-base-content/70">{pkg.manager.address}</p></div>
            </div>
            <p className="mt-3 text-sm">{pkg.manager.businessDescription}</p>
            {pkg.manager.phone && <a className="link mt-2 flex items-center gap-2 text-sm" href={`tel:${pkg.manager.phone}`}><Phone className="size-4" />{pkg.manager.phone}</a>}
          </div>
        )}
      </aside>
    </div>
  );
}
