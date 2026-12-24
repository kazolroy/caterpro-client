import { PackageForm } from "@/components/PackageForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <PackageForm id={(await params).id} base="manager" />;
}
