"use client";
import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Spinner } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import type { Person } from "@/lib/types";

function Application() {
  const me = useApi<Person>("/me");
  const [form, setForm] = useState({ businessName: "", businessDescription: "", phone: "", address: "" });
  const [busy, setBusy] = useState(false);
  const bind = (name: keyof typeof form) => ({ value: form[name], onChange: (e: { target: { value: string } }) => setForm({ ...form, [name]: e.target.value }) });
  if (me.loading && !me.data) return <Spinner />;
  if (me.data?.partnerRequest === "pending") return <p className="alert alert-info">Your application is under review. We will notify you in your dashboard.</p>;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      toast.success((await api("/partner-request", { method: "POST", body: form })).message);
      me.reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="panel grid gap-3">
      <label className="field">Business name<input className="input" required minLength={2} maxLength={80} {...bind("businessName")} /></label>
      <label className="field">About your business<textarea className="textarea" required minLength={20} maxLength={1000} rows={4} {...bind("businessDescription")} /></label>
      <label className="field">Business phone<input className="input" type="tel" required pattern="\+?[0-9 \-]{7,20}" {...bind("phone")} /></label>
      <label className="field">Address<input className="input" required minLength={5} {...bind("address")} /></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? "Submitting..." : "Submit application"}</button>
    </form>
  );
}

export default function Partner() {
  const { data, isPending } = useSession();
  return (
    <div className="wrap max-w-2xl py-12">
      <h1 className="text-4xl font-semibold text-primary">Become a catering partner</h1>
      <p className="mb-6 mt-3">Apply with your business details. Once an admin approves you, your account gets the Catering Manager dashboard.</p>
      {isPending ? <Spinner /> : !data ? (
        <div className="panel"><p>Create a free account first, then submit your application.</p><div className="mt-4 flex gap-3"><Link href="/register" className="btn btn-primary">Register</Link><Link href="/login" className="btn btn-outline btn-primary">Login</Link></div></div>
      ) : data.user.role === "customer" ? <Application /> : <p className="alert">You are signed in as {data.user.role}. <Link href="/dashboard" className="link">Open your dashboard</Link></p>}
    </div>
  );
}
