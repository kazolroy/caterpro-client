"use client";
import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";

export default function Contact() {
  const [form, setForm] = useState({ name: "", subject: "", message: "" });
  const bind = (name: keyof typeof form) => ({ value: form[name], onChange: (e: { target: { value: string } }) => setForm({ ...form, [name]: e.target.value }) });
  // Opens the visitor's mail app, so no message is silently lost.
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = `mailto:hello@caterpro.com?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(`${form.message}\n\n— ${form.name}`)}`;
  };
  return (
    <div className="wrap grid gap-10 py-12 lg:grid-cols-2">
      <div>
        <h1 className="text-4xl font-semibold text-primary">Talk to us</h1>
        <p className="mt-3">Questions about a booking, a payment or joining as a caterer? We are happy to help.</p>
        <ul className="mt-8 space-y-4">
          <li className="flex gap-3"><MapPin className="text-secondary" />Road 27, Dhanmondi, Dhaka 1209</li>
          <li className="flex gap-3"><Phone className="text-secondary" />+880 1700-000000</li>
          <li className="flex gap-3"><Mail className="text-secondary" />hello@caterpro.com</li>
        </ul>
      </div>
      <form onSubmit={submit} className="panel grid gap-4">
        <label className="field">Your name<input className="input" required minLength={2} {...bind("name")} /></label>
        <label className="field">Subject<input className="input" required minLength={3} {...bind("subject")} /></label>
        <label className="field">Message<textarea className="textarea" rows={6} required minLength={10} maxLength={1500} {...bind("message")} /></label>
        <button className="btn btn-primary">Open in e-mail app</button>
      </form>
    </div>
  );
}
