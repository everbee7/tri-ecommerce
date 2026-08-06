"use client";

import Link from "next/link";
import { useState } from "react";

export function RegisterForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [verificationUrl, setVerificationUrl] = useState("");
  const [error, setError] = useState(false);
  return (
    <form className="space-y-5" onSubmit={async (event) => {
      event.preventDefault(); setPending(true); setMessage(""); setError(false);
      const data = new FormData(event.currentTarget);
      const response = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: data.get("name"), email: data.get("email"), password: data.get("password") }) });
      const body = await response.json() as { message: string; verificationUrl?: string; issues?: string[] };
      setPending(false); setMessage(body.issues?.join(" · ") ?? body.message); setError(!response.ok); setVerificationUrl(body.verificationUrl ?? "");
      if (response.ok) event.currentTarget.reset();
    }}>
      {message && <div role={error ? "alert" : "status"} className={`rounded-lg border p-3 text-sm ${error ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{message}{verificationUrl && <><br /><Link className="font-bold underline" href={verificationUrl}>Development verification link</Link></>}</div>}
      <div><label className="auth-label" htmlFor="register-name">Full name</label><input className="auth-input" id="register-name" name="name" required minLength={2} autoComplete="name" /></div>
      <div><label className="auth-label" htmlFor="register-email">Email address</label><input className="auth-input" id="register-email" name="email" required type="email" autoComplete="email" /></div>
      <div><label className="auth-label" htmlFor="register-password">Password</label><input className="auth-input" id="register-password" name="password" required type="password" minLength={12} autoComplete="new-password" /><p className="mt-2 text-xs text-zinc-500">At least 12 characters with uppercase, lowercase, and a number.</p></div>
      <button disabled={pending} className="btn-primary h-13 w-full text-sm disabled:opacity-60">{pending ? "Creating account…" : "Create account"}</button>
      <p className="text-center text-sm text-zinc-500">Already registered? <Link href="/login" className="font-bold text-red-700">Sign in</Link></p>
    </form>
  );
}

