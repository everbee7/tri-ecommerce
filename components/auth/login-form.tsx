"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [show, setShow] = useState(false);
  const verified = searchParams.get("verified") === "true";
  return (
    <form className="space-y-5" onSubmit={async (event) => {
      event.preventDefault(); setPending(true); setError("");
      const data = new FormData(event.currentTarget);
      const result = await signIn("credentials", { email: data.get("email"), password: data.get("password"), redirect: false });
      setPending(false);
      if (result?.error) { setError("The email or password is incorrect, or the account is not verified."); return; }
      router.push("/account"); router.refresh();
    }}>
      {verified && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Email verified. You can now sign in.</p>}
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <Field icon={Mail} label="Email address"><input id="login-email" name="email" type="email" autoComplete="email" required className="auth-input" /></Field>
      <Field icon={LockKeyhole} label="Password"><div className="relative"><input id="login-password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required className="auth-input pr-12" /><button type="button" onClick={() => setShow((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500" aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button></div></Field>
      <div className="flex items-center justify-between text-sm"><label className="flex items-center gap-2"><input type="checkbox" name="remember" /> Remember me</label><Link href="/forgot-password" className="font-bold text-red-700">Forgot password?</Link></div>
      <button disabled={pending} className="btn-primary h-13 w-full text-sm disabled:opacity-60">{pending ? "Signing in…" : "Sign in"}</button>
      <p className="text-center text-sm text-zinc-500">New to Tri-State? <Link href="/register" className="font-bold text-red-700">Create an account</Link></p>
    </form>
  );
}

function Field({ icon: Icon, label, children }: { icon: typeof Mail; label: string; children: React.ReactNode }) { return <div><label className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-wider" htmlFor={label === "Email address" ? "login-email" : "login-password"}><Icon className="size-4 text-red-700" />{label}</label>{children}</div>; }

