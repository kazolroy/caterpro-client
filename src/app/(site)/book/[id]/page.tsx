"use client";
import { useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ErrorBox, Img, Spinner } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { bdt, tomorrow } from "@/lib/format";
import type { Pkg } from "@/lib/types";

export default function BookPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: pkg, loading, error } = useApi<Pkg>(`/packages/${id}`, false);
  const [form, setForm] = useState({ eventType: "Wedding", eventDate: "", eventTime: "13:00", location: "", contactPhone: "", guestCount: "", specialInstructions: "" });
  const [busy, setBusy] = useState(false);
  if (loading) return <Spinner />;
  if (error || !pkg) return <div className="wrap py-10"><ErrorBox message={error || "Package not found"} /></div>;

  const guests = Number(form.guestCount) || 0;
  const bind = (name: keyof typeof form) => ({ value: form[name], onChange: (e: { target: { value: string } }) => setForm({ ...form, [name]: e.target.value }) });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (guests < pkg.minGuests) return void toast.error(`This package needs at least ${pkg.minGuests} guests`);
    if (form.eventDate < tomorrow()) return void toast.error("Choose a future date");
    setBusy(true);
    try {
      // Only the event details are sent; the server calculates the amount.
      const res = await api<{ _id: string }>("/customer/bookings", { method: "POST", body: { ...form, guestCount: guests, packageId: pkg._id } });
      toast.success("Booking request submitted");
      router.push(`/booking/${res._id}`);
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  };
  return (
    <div className="wrap grid gap-8 py-10 lg:grid-cols-3">
      <form onSubmit={submit} className="panel grid gap-4 sm:grid-cols-2 lg:col-span-2">
        <h1 className="text-3xl font-semibold sm:col-span-2">Request this package</h1>
        <label className="field">Event type
          <select className="select" {...bind("eventType")}>{["Wedding", "Corporate", "Birthday", "Outdoor", "Family Gathering", "Other"].map((t) => <option key={t}>{t}</option>)}</select>
        </label>
        <label className="field">Guests (min {pkg.minGuests})<input className="input" type="number" required min={pkg.minGuests} max={10000} step={1} {...bind("guestCount")} /></label>
        <label className="field">Event date<input className="input" type="date" required min={tomorrow()} {...bind("eventDate")} /></label>
        <label className="field">Start time<input className="input" type="time" required {...bind("eventTime")} /></label>
        <label className="field sm:col-span-2">Event location<input className="input" required minLength={5} maxLength={250} placeholder="Venue and full address" {...bind("location")} /></label>
        <label className="field sm:col-span-2">Contact phone<input className="input" type="tel" required pattern="\+?[0-9 \-]{7,20}" placeholder="01XXXXXXXXX" {...bind("contactPhone")} /></label>
        <label className="field sm:col-span-2">Special requirements<textarea className="textarea" rows={4} maxLength={1000} placeholder="Allergies, spice level, setup needs..." {...bind("specialInstructions")} /></label>
        <button className="btn btn-primary sm:col-span-2" disabled={busy}>{busy && <span className="loading loading-spinner loading-sm" />}Submit booking request</button>
      </form>
      <aside className="panel self-start">
        <Img src={pkg.images[0]} alt={pkg.name} className="aspect-video w-full rounded-field" />
        <h2 className="mt-3 text-xl font-semibold">{pkg.name}</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between"><dt>Price per person</dt><dd>{bdt(pkg.pricePerPerson)}</dd></div>
          <div className="flex justify-between"><dt>Guests</dt><dd>{guests}</dd></div>
          <div className="flex justify-between border-t border-base-300 pt-2 text-lg font-semibold"><dt>Quotation total</dt><dd>{bdt(pkg.pricePerPerson * guests)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-base-content/60">Payable in full after the event is completed.</p>
      </aside>
    </div>
  );
}
