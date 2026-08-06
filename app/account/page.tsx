import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MapPin, Package, ShieldCheck, UserRound } from "lucide-react";
import { auth, signOut } from "@/auth";

export const metadata: Metadata = { title: "My Account", robots: { index: false, follow: false } };
export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/account");
  const cards = [[Package, "Orders", "Review order and payment history", "/account/orders"], [MapPin, "Addresses", "Manage shipping and billing addresses", "/account/addresses"], [UserRound, "Profile", "Update contact information", "/account/profile"], [ShieldCheck, "Security", "Change password and session settings", "/account/security"]] as const;
  return <div className="min-h-[70vh] bg-zinc-100 py-14 text-zinc-950"><div className="mx-auto max-w-6xl px-5"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="section-kicker">Customer account</p><h1 className="mt-2 text-4xl font-black uppercase">Hello, {session.user.name?.split(" ")[0] ?? "researcher"}</h1><p className="mt-2 text-zinc-500">{session.user.email}</p></div><form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}><button className="rounded-lg border border-zinc-300 bg-white px-5 py-3 text-xs font-black uppercase hover:border-red-700 hover:text-red-700">Log out</button></form></div><div className="mt-10 grid gap-5 sm:grid-cols-2">{cards.map(([Icon, title, copy, href]) => <Link key={href} href={href} className="rounded-2xl border border-zinc-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><Icon className="size-7 text-red-700" /><h2 className="mt-5 text-xl font-black uppercase">{title}</h2><p className="mt-2 text-sm text-zinc-500">{copy}</p></Link>)}</div>{session.user.role === "admin" && <Link href="/admin" className="btn-primary mt-8 inline-block">Open admin dashboard</Link>}</div></div>;
}

