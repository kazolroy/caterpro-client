import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <p className="font-display text-8xl font-semibold text-accent">404</p>
      <h1 className="mt-2 text-3xl font-semibold text-primary">This dish isn&apos;t on the menu</h1>
      <p className="mt-2">The page you are looking for does not exist.</p>
      <Link href="/" className="btn btn-primary mt-6">Back to home</Link>
    </div>
  );
}
