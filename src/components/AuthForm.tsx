"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { ImageInput } from "./ImageInput";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const register = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "", image: "", phone: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const bind = (name: keyof typeof form) => ({ value: form[name], onChange: (e: { target: { value: string } }) => setForm({ ...form, [name]: e.target.value }) });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (register && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(form.password))
      return setError("Use 8+ characters with upper case, lower case and a number.");
    setBusy(true);
    const { email, password, name, image, phone } = form;
    const res = register
      ? await authClient.signUp.email({ email, password, name, image: image || undefined, phone: phone || undefined })
      : await authClient.signIn.email({ email, password });
    if (res.error) {
      setBusy(false);
      return setError(res.error.message || "Something went wrong. Please try again.");
    }
    clearToken();
    toast.success(register ? "Welcome to CaterPro!" : "Logged in successfully");
    window.location.href = "/dashboard";
  };
  const google = async () => {
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard", errorCallbackURL: "/login" });
    if (error) toast.error("Google sign-in is not available right now");
  };
  return (
    <div className="wrap flex justify-center py-12">
      <div className="panel w-full max-w-md">
        <h1 className="text-3xl font-semibold">{register ? "Create your account" : "Welcome back"}</h1>
        <p className="mb-5 mt-1 text-sm text-base-content/70">{register ? "Book caterers in minutes." : "Log in to manage your bookings."}</p>
        <form onSubmit={submit} className="grid gap-3">
          {register && <label className="field">Full name<input className="input" required minLength={2} maxLength={60} autoComplete="name" {...bind("name")} /></label>}
          <label className="field">E-mail<input className="input" type="email" required autoComplete="email" {...bind("email")} /></label>
          <label className="field">Password<input className="input" type="password" required minLength={8} maxLength={128} autoComplete={register ? "new-password" : "current-password"} {...bind("password")} /></label>
          {register && (
            <>
              <label className="field">Phone (optional)<input className="input" type="tel" pattern="\+?[0-9 \-]{7,20}" {...bind("phone")} /></label>
              <ImageInput label="Profile image (optional)" value={form.image} onChange={(image) => setForm((f) => ({ ...f, image }))} />
            </>
          )}
          {error && <p className="alert alert-error alert-soft text-sm" role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={busy}>{busy && <span className="loading loading-spinner loading-sm" />}{register ? "Register" : "Login"}</button>
        </form>
        <div className="divider">or</div>
        <button className="btn btn-outline w-full" onClick={google}><span className="font-bold text-info">G</span>{register ? "Sign up" : "Continue"} with Google</button>
        <p className="mt-4 text-center text-sm">
          {register ? "Already registered? " : "New here? "}
          <Link className="link link-secondary font-semibold" href={register ? "/login" : "/register"}>{register ? "Log in" : "Create an account"}</Link>
        </p>
      </div>
    </div>
  );
}
