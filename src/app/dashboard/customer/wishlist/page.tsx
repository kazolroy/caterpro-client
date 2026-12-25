"use client";
import Link from "next/link";
import { ActionButton } from "@/components/actions";
import { PackageCard } from "@/components/PackageCard";
import { CardSkeletons, Empty, ErrorBox, PageTitle } from "@/components/ui";
import { useApi } from "@/lib/api";
import type { Pkg } from "@/lib/types";

export default function Page() {
  const { data, loading, error, reload } = useApi<Pkg[]>("/wishlist");
  return (
    <>
      <PageTitle title="Wishlist" />
      {loading ? <CardSkeletons count={4} /> : error ? <ErrorBox message={error} retry={reload} /> : !data?.length ? (
        <Empty title="Nothing saved yet" action={<Link href="/dashboard/customer/packages" className="btn btn-primary btn-sm">Explore packages</Link>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.map((p) => <div key={p._id} className="flex flex-col gap-2"><PackageCard pkg={p} /><ActionButton path={`/wishlist/${p._id}`} method="POST" done={reload} className="btn btn-sm btn-ghost">Remove</ActionButton></div>)}
        </div>
      )}
    </>
  );
}
