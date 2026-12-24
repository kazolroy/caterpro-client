import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalogue } from "@/components/Catalogue";
import { CardSkeletons, PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Catering Services" };

export default function PackagesPage() {
  return (
    <div className="wrap py-10">
      <PageTitle title="Catering packages" text="Search, filter and compare packages from verified caterers." />
      <Suspense fallback={<CardSkeletons />}><Catalogue /></Suspense>
    </div>
  );
}
