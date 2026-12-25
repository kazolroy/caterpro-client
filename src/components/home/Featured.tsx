"use client";
import Link from "next/link";
import { useApi } from "@/lib/api";
import type { Category, Paged, Pkg } from "@/lib/types";
import { PackageCard } from "../PackageCard";
import { CardSkeletons, Empty, ErrorBox, Img, Reveal } from "../ui";

export function Featured() {
  const { data, loading, error, reload } = useApi<Paged<Pkg>>("/packages?featured=1&limit=4", false);
  return (
    <section className="wrap py-16">
      <h2 className="text-3xl font-semibold">Featured catering packages</h2>
      <p className="mb-8 mt-2 text-base-content/70">Fixed prices per person, with every dish listed.</p>
      {loading ? <CardSkeletons count={4} /> : error ? <ErrorBox message={error} retry={reload} /> : !data?.items.length ? (
        <Empty title="No packages yet" text="Our partners are preparing their menus. Please check back soon." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{data.items.map((p, i) => <Reveal key={p._id} delay={(i % 4) * 0.08} className="h-full"><PackageCard pkg={p} /></Reveal>)}</div>
      )}
      <div className="mt-8 text-center"><Link href="/packages" className="btn btn-outline btn-primary">See all packages</Link></div>
    </section>
  );
}

export function Categories() {
  const { data, loading, error, reload } = useApi<Category[]>("/categories", false);
  return (
    <section className="bg-base-100 py-16">
      <div className="wrap">
        <h2 className="mb-8 text-3xl font-semibold">Popular catering categories</h2>
        {loading ? <CardSkeletons count={3} /> : error ? <ErrorBox message={error} retry={reload} /> : !data?.length ? <Empty title="No categories yet" /> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {data.map((c, i) => (
              <Reveal key={c._id} delay={(i % 5) * 0.06} className="h-full">
                <Link href={`/packages?category=${c._id}`} className="flex h-full flex-col overflow-hidden rounded-box border border-base-300 bg-base-200 transition hover:-translate-y-1 hover:border-accent hover:shadow-md">
                  <Img src={c.image} alt={c.name} className="aspect-square w-full" />
                  <div className="p-4"><h3 className="font-semibold">{c.name}</h3><p className="mt-1 text-xs text-base-content/70">{c.description}</p></div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

type Testimonial = { _id: string; rating: number; comment: string; customer: { name: string; image?: string } };
export function Testimonials() {
  const { data } = useApi<Testimonial[]>("/testimonials", false);
  if (!data?.length) return null; // only real reviews are ever shown
  return (
    <section className="wrap py-16">
      <h2 className="mb-8 text-3xl font-semibold">What our customers say</h2>
      <div className="grid gap-6 md:grid-cols-3">
        {data.map((t) => (
          <figure key={t._id} className="panel flex flex-col gap-3">
            <p className="text-accent" aria-label={`${t.rating} out of 5`}>{"★".repeat(t.rating)}</p>
            <blockquote className="flex-1">{t.comment}</blockquote>
            <figcaption className="text-sm font-semibold">{t.customer.name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
