import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2, FlaskConical, ShieldCheck, Truck } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { getProducts } from "@/lib/products";

export default async function HomePage() {
  const products = await getProducts();
  const featured = products.filter((product) => product.featured).slice(0, 4);
  const stacks = products.filter((product) => product.collection === "Stacks").slice(0, 3);
  const newProducts = products.filter((product) => product.isNew).slice(0, 3);

  return (
    <>
      <section className="relative isolate min-h-[calc(100svh-72px)] overflow-hidden bg-black">
        <Image src="/images/hero-lab-vials.png" alt="Research vials illuminated in a red and black laboratory setting" fill priority className="object-cover object-[68%_center]" sizes="100vw" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.96)_0%,rgba(0,0,0,.78)_35%,rgba(0,0,0,.12)_72%)] sm:bg-[linear-gradient(90deg,rgba(0,0,0,.94)_0%,rgba(0,0,0,.55)_48%,rgba(0,0,0,.05)_75%)]" />
        <div className="relative mx-auto flex min-h-[calc(100svh-72px)] max-w-[1440px] items-center px-6 py-20 lg:px-12">
          <div className="max-w-2xl">
            <p className="section-kicker">Purity documented · Quality controlled</p>
            <h1 className="mt-5 text-5xl font-black uppercase leading-[.92] tracking-[-.04em] sm:text-7xl lg:text-[6.2rem]">
              Tri-State<br /><span className="text-red-600">Compounds</span>
            </h1>
            <p className="mt-7 max-w-xl text-xl font-bold uppercase tracking-[.12em] text-zinc-100 sm:text-2xl">Lab-grade research peptides</p>
            <p className="mt-4 max-w-lg leading-7 text-zinc-300">Purpose-built for qualified researchers who expect transparent documentation, consistent handling, and uncompromising standards.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/shop" className="btn-primary flex h-14 items-center justify-center gap-2 px-8 text-sm">Shop peptides <ArrowRight className="size-4" /></Link>
              <Link href="/shop?collection=stacks" className="flex h-14 items-center justify-center rounded-lg border border-red-600 bg-black/30 px-8 text-sm font-black uppercase tracking-wide transition hover:bg-red-700">View stacks</Link>
            </div>
            <p className="mt-9 text-[11px] font-bold uppercase tracking-[.24em] text-zinc-400">99%+ purity targets · Lab tested · Research use only</p>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 text-zinc-950">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="section-kicker">The research bench</p><h2 className="mt-2 text-4xl font-black uppercase tracking-tight sm:text-5xl">Featured compounds</h2></div>
            <Link href="/shop" className="flex items-center gap-2 text-sm font-black uppercase text-red-700 hover:text-red-900">View all products <ArrowRight className="size-4" /></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-zinc-950 py-20">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-6 lg:grid-cols-[.9fr_1.1fr] lg:px-8">
          <div>
            <p className="section-kicker">The standard behind every vial</p>
            <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">Quality you can verify.</h2>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-400">Our catalog is organized around traceability. Product records connect variants, inventory, lot data, and certificates so researchers can verify what they receive.</p>
            <Link href="/coa" className="btn-primary mt-8 inline-flex items-center gap-2">Browse certificates <ArrowRight className="size-4" /></Link>
          </div>
          <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
            {[
              [FlaskConical, "Research focused", "Products are described without medical claims or treatment guidance."],
              [FileCheck2, "Batch documentation", "COA records connect product, lot, testing date, and downloadable analysis."],
              [ShieldCheck, "Secure checkout", "Browser prices are never trusted; totals are rebuilt on the server."],
              [Truck, "Careful fulfillment", "Inventory-aware ordering with configurable shipping methods and thresholds."],
            ].map(([Icon, title, copy]) => {
              const FeatureIcon = Icon as typeof FlaskConical;
              return <div key={String(title)} className="bg-black p-7"><FeatureIcon className="size-7 text-red-600" /><h3 className="mt-5 text-lg font-black uppercase">{String(title)}</h3><p className="mt-2 text-sm leading-6 text-zinc-500">{String(copy)}</p></div>;
            })}
          </div>
        </div>
      </section>

      {stacks.length > 0 && <ProductStrip title="Popular stacks" kicker="Built for research workflows" products={stacks} href="/shop?collection=stacks" />}

      <section className="relative overflow-hidden bg-red-800 py-20">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_50%,white_0,transparent_38%)]" />
        <div className="relative mx-auto grid max-w-[1200px] items-center gap-10 px-6 md:grid-cols-[1fr_auto]">
          <div><p className="text-xs font-black uppercase tracking-[.24em] text-red-100">Certificates of analysis</p><h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">Know the lot. See the data.</h2><p className="mt-4 max-w-2xl text-red-100">Search published records by product or lot number and review relevant testing information before beginning research.</p></div>
          <Link href="/coa" className="flex h-14 items-center justify-center gap-2 rounded-lg bg-white px-7 text-sm font-black uppercase text-red-800 transition hover:bg-zinc-100">Search COAs <FileCheck2 className="size-5" /></Link>
        </div>
      </section>

      {newProducts.length > 0 && <ProductStrip title="New to the catalog" kicker="Recently added" products={newProducts} href="/shop?sort=newest" muted />}

      <section className="bg-zinc-950 py-16">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <CheckCircle2 className="mx-auto size-9 text-red-600" />
          <h2 className="mt-5 text-3xl font-black uppercase">For qualified laboratory research only</h2>
          <p className="mx-auto mt-4 max-w-3xl leading-7 text-zinc-400">Products are not medicines and are not intended to diagnose, treat, cure, or prevent disease. No information on this site should be interpreted as medical advice, dosage guidance, or a recommendation for human use.</p>
        </div>
      </section>
    </>
  );
}

function ProductStrip({ title, kicker, products, href, muted = false }: { title: string; kicker: string; products: Awaited<ReturnType<typeof getProducts>>; href: string; muted?: boolean }) {
  return <section className={`${muted ? "bg-zinc-100" : "bg-white"} py-20 text-zinc-950`}><div className="mx-auto max-w-[1200px] px-5"><div className="mb-10 flex items-end justify-between gap-5"><div><p className="section-kicker">{kicker}</p><h2 className="mt-2 text-4xl font-black uppercase tracking-tight">{title}</h2></div><Link href={href} className="hidden items-center gap-2 text-sm font-black uppercase text-red-700 sm:flex">View collection <ArrowRight className="size-4" /></Link></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div></div></section>;
}
