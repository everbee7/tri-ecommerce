import type { Metadata } from "next";
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Shop Research Compounds", description: "Browse research peptides, stacks, and laboratory accessories." };

type ShopPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const value = (key: string) => typeof params[key] === "string" ? params[key] : undefined;
  const filters = { query: value("q"), category: value("category"), collection: value("collection"), availability: value("availability"), sort: value("sort") };
  const products = await getProducts(filters);
  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-950">
      <section className="border-b border-white/10 bg-black px-5 py-12 text-white">
        <div className="mx-auto max-w-[1500px]"><p className="section-kicker">Tri-State catalog</p><h1 className="mt-2 text-4xl font-black uppercase tracking-tight sm:text-6xl">Research compounds</h1><p className="mt-4 max-w-2xl text-zinc-400">Variant-level availability and pricing for laboratory research products. Research use only.</p></div>
      </section>
      <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-6">
        <form method="get" className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm md:grid-cols-[minmax(220px,1fr)_repeat(4,minmax(140px,auto))_auto]">
          <div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" /><label className="sr-only" htmlFor="catalog-search">Search catalog</label><input id="catalog-search" name="q" defaultValue={filters.query} placeholder="Search products or SKU…" className="h-11 w-full rounded-lg border border-zinc-300 pl-9 pr-3 text-sm outline-none focus:border-red-700 focus:ring-2 focus:ring-red-700/20" /></div>
          <FilterSelect name="category" label="Category" value={filters.category} options={[["all", "All categories"], ["peptides", "Peptides"], ["stacks", "Stacks"], ["accessories", "Accessories"]]} />
          <FilterSelect name="collection" label="Collection" value={filters.collection} options={[["all", "All collections"], ["peptides", "Peptides"], ["stacks", "Stacks"]]} />
          <FilterSelect name="availability" label="Availability" value={filters.availability} options={[["all", "Any availability"], ["in-stock", "In stock"]]} />
          <FilterSelect name="sort" label="Sort" value={filters.sort} options={[["featured", "Featured"], ["newest", "Newest"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["best-selling", "Best selling"], ["name", "Name A to Z"]]} />
          <button className="btn-primary flex h-11 items-center justify-center gap-2 px-5"><SlidersHorizontal className="size-4" /> Apply</button>
        </form>
        <div className="mt-7 flex items-center justify-between"><p className="text-sm text-zinc-500"><strong className="text-zinc-950">{products.length}</strong> products</p>{Object.values(filters).some(Boolean) && <Link className="text-xs font-black uppercase text-red-700 hover:text-red-900" href="/shop">Clear filters</Link>}</div>
        {products.length > 0 ? <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="my-20 rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center"><h2 className="text-xl font-black uppercase">No products found</h2><p className="mt-2 text-zinc-500">Try a broader search or clear the current filters.</p><Link href="/shop" className="btn-primary mt-6 inline-block">Reset catalog</Link></div>}
      </div>
    </div>
  );
}

function FilterSelect({ name, label, value, options }: { name: string; label: string; value?: string; options: [string, string][] }) {
  return <div><label htmlFor={`filter-${name}`} className="sr-only">{label}</label><select id={`filter-${name}`} name={name} defaultValue={value ?? options[0][0]} className="h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm font-semibold outline-none focus:border-red-700 focus:ring-2 focus:ring-red-700/20">{options.map(([optionValue, optionLabel]) => <option value={optionValue} key={optionValue}>{optionLabel}</option>)}</select></div>;
}

