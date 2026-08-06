import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Customer Login", robots: { index: false, follow: false } };
export default function LoginPage() { return <AuthShell title="Welcome back" copy="Access your orders, addresses, and account preferences."><Suspense><LoginForm /></Suspense></AuthShell>; }
export function AuthShell({ title, copy, children }: { title: string; copy: string; children: React.ReactNode }) { return <div className="grid min-h-[calc(100svh-72px)] place-items-center bg-zinc-100 px-5 py-16 text-zinc-950"><div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-7 shadow-xl sm:p-9"><p className="section-kicker">Tri-State account</p><h1 className="mt-2 text-3xl font-black uppercase tracking-tight">{title}</h1><p className="mt-3 text-sm leading-6 text-zinc-500">{copy}</p><div className="my-7 h-px bg-zinc-200" />{children}</div></div>; }

