import { Suspense } from "react";
import { Catalogue } from "@/components/Catalogue";
import { CardSkeletons, PageTitle } from "@/components/ui";

export default function Page() {
  return <><PageTitle title="Explore packages" /><Suspense fallback={<CardSkeletons />}><Catalogue /></Suspense></>;
}
