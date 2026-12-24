"use client";
import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <h1 className="text-3xl font-semibold text-primary">Something went wrong</h1>
      <p className="mt-2">An unexpected error occurred. Please try again.</p>
      <div className="mt-6 flex gap-3"><button className="btn btn-primary" onClick={reset}>Try again</button><Link href="/" className="btn btn-outline btn-primary">Back to home</Link></div>
    </div>
  );
}
