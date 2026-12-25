"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useApi } from "@/lib/api";
import type { Category, Paged, Pkg } from "@/lib/types";
import { PackageCard } from "./PackageCard";
import { CardSkeletons, Empty, ErrorBox, Pagination } from "./ui";

/** Filters live in the URL, so refreshing or sharing keeps them. */
export function Catalogue() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const get = (k: string) => params.get(k) ?? "";
  const [search, setSearch] = useState(get("search"));
  const [min, setMin] = useState(get("minPrice"));
  const [max, setMax] = useState(get("maxPrice"));

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in changes)) next.delete("page");
    router.replace(`${path}?${next}`, { scroll: false });
  };
  // Debounce typing before hitting the API.
  useEffect(() => {
    if (search === get("search") && min === get("minPrice") && max === get("maxPrice")) return;
    const t = setTimeout(() => update({ search, minPrice: min, maxPrice: max }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, min, max]);

  const categories = useApi<Category[]>("/categories", false);
  const { data, loading, error, reload } = useApi<Paged<Pkg>>(`/packages?${params}`, false);
  const clear = () => { setSearch(""); setMin(""); setMax(""); router.replace(path, { scroll: false }); };

  return (
    <>
      <div className="panel mb-6 grid gap-3 md:grid-cols-2 lg:grid-cols-6">
        <label className="input w-full lg:col-span-2"><Search className="size-4" /><input aria-label="Search by package name" placeholder="Search by package name" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
        <select aria-label="Category" className="select w-full" value={get("category")} onChange={(e) => update({ category: e.target.value })}>
          <option value="">All categories</option>
          {categories.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <div className="join">
          <input aria-label="Minimum price" type="number" min={0} placeholder="Min ৳" className="input join-item w-full" value={min} onChange={(e) => setMin(e.target.value)} />
          <input aria-label="Maximum price" type="number" min={0} placeholder="Max ৳" className="input join-item w-full" value={max} onChange={(e) => setMax(e.target.value)} />
        </div>
        <select aria-label="Sort" className="select w-full" value={get("sort")} onChange={(e) => update({ sort: e.target.value })}>
          <option value="">Newest first</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
        <button className="btn btn-outline btn-primary" onClick={clear}>Clear filters</button>
      </div>
      {data && <p className="mb-4 text-sm font-medium">{data.total} package{data.total === 1 ? "" : "s"} available</p>}
      {loading ? <CardSkeletons count={8} /> : error ? <ErrorBox message={error} retry={reload} /> : !data?.items.length ? (
        <Empty title="No packages match" text="Try a different name, category or price range." action={<button className="btn btn-primary btn-sm" onClick={clear}>Clear filters</button>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{data.items.map((p) => <PackageCard key={p._id} pkg={p} />)}</div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onPage={(p) => update({ page: String(p) })} />}
    </>
  );
}
