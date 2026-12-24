import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function Unauthorized() {
  return (
    <div className="wrap flex flex-col items-center py-24 text-center">
      <ShieldAlert className="size-16 text-secondary" />
      <h1 className="mt-4 text-3xl font-semibold">You don&apos;t have access to this page</h1>
      <p className="mt-2 max-w-md">Your account role is not allowed here, or the account is inactive.</p>
      <div className="mt-6 flex gap-3"><Link href="/" className="btn btn-primary">Back to home</Link><Link href="/dashboard" className="btn btn-outline btn-primary">My dashboard</Link></div>
    </div>
  );
}
