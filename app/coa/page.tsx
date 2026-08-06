import type { Metadata } from "next";
import Link from "next/link";
import { Download, FileCheck2, Search } from "lucide-react";

export const metadata: Metadata = { title: "Certificates of Analysis", description: "Search Tri-State Compounds laboratory documentation by product and lot." };
const records = [
  { product: "NAD+", slug: "nad-plus", lot: "NAD-26-041", tested: "July 18, 2026", result: "Identity confirmed · 99.3% purity" },
  { product: "TB-500", slug: "tb-500", lot: "TB5-26-037", tested: "July 7, 2026", result: "Identity confirmed · 99.1% purity" },
  { product: "Tesamorelin", slug: "tesamorelin", lot: "TES-26-029", tested: "June 24, 2026", result: "Identity confirmed · 99.5% purity" },
];
type CoaProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };
export default async function CoaPage({ searchParams }: CoaProps) {
  const params = await searchParams; const query = typeof params.q === "string" ? params.q.toLowerCase() : ""; const product = typeof params.product === "string" ? params.product : "";
  const filtered = records.filter((record) => (!query || `${record.product} ${record.lot}`.toLowerCase().includes(query)) && (!product || record.slug === product));
  return <div className="min-h-[70vh] bg-zinc-100 py-16 text-zinc-950"><div className="mx-auto max-w-6xl px-5"><p className="section-kicker">Transparent testing</p><h1 className="mt-2 text-4xl font-black uppercase sm:text-6xl">Certificates of analysis</h1><p className="mt-4 max-w-2xl text-zinc-600">Find published batch documentation by product or lot number.</p><form className="relative mt-9 max-w-2xl"><Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-zinc-400" /><label className="sr-only" htmlFor="coa-search">Search COA records</label><input id="coa-search" name="q" defaultValue={query} placeholder="Product name or lot number…" className="h-14 w-full rounded-xl border border-zinc-300 bg-white pl-12 pr-28 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-700/20" /><button className="btn-primary absolute right-1.5 top-1.5 h-11">Search</button></form><div className="mt-10 space-y-4">{filtered.map((record) => <article key={record.lot} className="grid gap-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:grid-cols-[auto_1fr_auto] sm:items-center"><div className="grid size-12 place-items-center rounded-full bg-red-50"><FileCheck2 className="text-red-700" /></div><div><h2 className="text-lg font-black uppercase">{record.product}</h2><p className="mt-1 text-sm text-zinc-500">Lot {record.lot} · Tested {record.tested}</p><p className="mt-2 text-sm font-semibold text-emerald-700">{record.result}</p></div><div className="flex gap-2"><Link href={`/products/${record.slug}`} className="rounded-lg border border-zinc-300 px-4 py-3 text-xs font-black uppercase">Product</Link><button disabled title="Sample record — upload a PDF in admin" className="flex items-center gap-2 rounded-lg bg-zinc-200 px-4 py-3 text-xs font-black uppercase text-zinc-500"><Download className="size-4" /> PDF</button></div></article>)}{filtered.length === 0 && <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">No published certificates match this search.</div>}</div></div></div>;
}

