"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

export function ForgotPasswordForm() {
  const [message, setMessage] = useState("");
  const [resetUrl, setResetUrl] = useState("");
  return <form className="space-y-5" onSubmit={async (event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const response = await fetch("/api/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email") }) }); const body = await response.json() as { message: string; resetUrl?: string }; setMessage(body.message); setResetUrl(body.resetUrl ?? ""); }}>
    {message && <p className="rounded-lg bg-zinc-100 p-3 text-sm" role="status">{message}{resetUrl && <><br /><Link className="font-bold text-red-700 underline" href={resetUrl}>Development reset link</Link></>}</p>}
    <div><label className="auth-label" htmlFor="forgot-email">Email address</label><input className="auth-input" id="forgot-email" name="email" type="email" required autoComplete="email" /></div><button className="btn-primary h-13 w-full">Send reset link</button><p className="text-center text-sm"><Link className="font-bold text-red-700" href="/login">Back to login</Link></p>
  </form>;
}

export function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  const [message, setMessage] = useState(""); const [ok, setOk] = useState(false);
  return <form className="space-y-5" onSubmit={async (event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const response = await fetch("/api/auth/reset-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password: form.get("password") }) }); const body = await response.json() as { message: string }; setMessage(body.message); setOk(response.ok); }}>
    {message && <p role="status" className={`rounded-lg p-3 text-sm ${ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}>{message}</p>}
    {!ok && <><div><label className="auth-label" htmlFor="reset-password">New password</label><input className="auth-input" id="reset-password" name="password" type="password" minLength={12} required autoComplete="new-password" /><p className="mt-2 text-xs text-zinc-500">At least 12 characters with uppercase, lowercase, and a number.</p></div><button disabled={!token} className="btn-primary h-13 w-full disabled:opacity-50">Update password</button></>}{ok && <Link className="btn-primary block text-center" href="/login">Continue to login</Link>}
  </form>;
}

