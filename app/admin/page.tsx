import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Boxes, DollarSign, PackageCheck, ShoppingBag, Users } from "lucide-react";
import { auth } from "@/auth";
import { getProducts } from "@/lib/products";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin Dashboard", robots: { index: false, follow: false } };
export default async function AdminPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "admin") redirect("/account");
  const products = await getProducts();
  const inventoryUnits = products.flatMap((product) => product.variants).reduce((sum, variant) => sum + variant.inventoryQuantity, 0);
  const lowStock = products.flatMap((product) => product.variants.map((variant) => ({ product, variant }))).filter(({ variant }) => variant.inventoryQuantity <= variant.lowStockThreshold);
  const metrics = [[DollarSign, "Revenue", formatMoney(0)], [ShoppingBag, "Orders", "0"], [Users, "Customers", "—"], [Boxes, "Inventory units", inventoryUnits.toString()]] as const;
  return <div className="min-h-screen bg-zinc-100 text-zinc-950"><div className="mx-auto max-w-[1400px] px-5 py-10"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="section-kicker">Administration</p><h1 className="mt-2 text-4xl font-black uppercase">Operations overview</h1></div><Link href="/admin/products/new" className="btn-primary">Add product</Link></div><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(([Icon, label, value]) => <div key={label} className="rounded-2xl border border-zinc-200 bg-white p-6"><Icon className="size-6 text-red-700" /><p className="mt-5 text-xs font-black uppercase tracking-wider text-zinc-500">{label}</p><p className="mt-1 text-3xl font-black">{value}</p></div>)}</div><div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]"><section className="rounded-2xl border border-zinc-200 bg-white p-6"><h2 className="text-lg font-black uppercase">Catalog at a glance</h2><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500"><tr><th className="pb-3">Product</th><th className="pb-3">Category</th><th className="pb-3">Variants</th><th className="pb-3">Status</th></tr></thead><tbody>{products.slice(0, 8).map((product) => <tr className="border-b border-zinc-100" key={product.id}><td className="py-4 font-bold">{product.name}</td><td>{product.category}</td><td>{product.variants.length}</td><td><span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">Active</span></td></tr>)}</tbody></table></div></section><section className="rounded-2xl bg-zinc-950 p-6 text-white"><PackageCheck className="size-7 text-red-600" /><h2 className="mt-5 text-lg font-black uppercase">Low stock</h2>{lowStock.length ? <ul className="mt-5 space-y-3">{lowStock.map(({ product, variant }) => <li key={variant.id} className="flex justify-between border-b border-white/10 pb-3 text-sm"><span>{product.name} · {variant.name}</span><strong className="text-red-500">{variant.inventoryQuantity}</strong></li>)}</ul> : <p className="mt-4 text-sm text-zinc-400">No variants are below their threshold.</p>}</section></div></div></div>;
}
