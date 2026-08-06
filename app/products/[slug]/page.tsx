import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, FileCheck2, FlaskConical, PackageCheck, ShieldAlert } from "lucide-react";
import { ProductPurchasePanel } from "@/components/products/product-purchase-panel";
import { ProductCard } from "@/components/products/product-card";
import { getProductBySlug, getProducts } from "@/lib/products";

type ProductPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return { title: product.seoTitle, description: product.seoDescription, alternates: { canonical: `/products/${slug}` }, openGraph: { title: product.seoTitle, description: product.seoDescription, images: product.images } };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [product, allProducts] = await Promise.all([getProductBySlug(slug), getProducts()]);
  if (!product) notFound();
  const related = allProducts.filter((candidate) => candidate.id !== product.id && (candidate.category === product.category || candidate.collection === product.collection)).slice(0, 3);
  const structuredData = { "@context": "https://schema.org", "@type": "Product", name: product.name, image: product.images, description: product.shortDescription, sku: product.variants[0].sku, offers: product.variants.map((variant) => ({ "@type": "Offer", priceCurrency: "USD", price: (variant.priceCents / 100).toFixed(2), availability: variant.inventoryQuantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: `/products/${product.slug}` })) };
  return (
    <div className="bg-white text-zinc-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-[1300px] px-5 py-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-zinc-500"><Link href="/">Home</Link><ChevronRight className="size-3" /><Link href="/shop">Shop</Link><ChevronRight className="size-3" /><span className="text-zinc-900">{product.name}</span></nav>
        <div className="grid gap-10 py-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative overflow-hidden rounded-2xl bg-zinc-100"><Image src={product.images[0]} alt={`${product.name} research vial`} width={900} height={900} priority className="aspect-square w-full object-cover" /></div>
          <div className="lg:pt-8"><p className="section-kicker">{product.category} · {product.collection}</p><h1 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-6xl">{product.name}</h1><p className="mt-5 text-lg leading-8 text-zinc-600">{product.shortDescription}</p><div className="my-7 h-px bg-zinc-200" /><ProductPurchasePanel product={product} /><div className="mt-7 rounded-xl border border-red-200 bg-red-50 p-4"><div className="flex gap-3"><ShieldAlert className="mt-0.5 size-5 shrink-0 text-red-700" /><div><p className="text-sm font-black uppercase text-red-800">{product.disclaimer}</p><p className="mt-1 text-sm leading-6 text-red-900/70">No medical use, dosing guidance, or treatment recommendation is provided.</p></div></div></div></div>
        </div>
        <div className="grid gap-px overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-200 md:grid-cols-3">
          <Detail icon={FlaskConical} title="Product details" copy={product.description} />
          <Detail icon={PackageCheck} title="Storage information" copy={product.storageInformation} />
          <Detail icon={FileCheck2} title="COA documentation" copy="Lot-specific certificates are published in our searchable COA library when available." link={`/coa?product=${product.slug}`} />
        </div>
        {related.length > 0 && <section className="py-20"><p className="section-kicker">Continue exploring</p><h2 className="mt-2 text-3xl font-black uppercase">Related products</h2><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></section>}
      </div>
    </div>
  );
}

function Detail({ icon: Icon, title, copy, link }: { icon: typeof FlaskConical; title: string; copy: string; link?: string }) {
  return <div className="bg-zinc-50 p-7"><Icon className="size-6 text-red-700" /><h2 className="mt-4 text-lg font-black uppercase">{title}</h2><p className="mt-3 text-sm leading-6 text-zinc-600">{copy}</p>{link && <Link href={link} className="mt-4 inline-block text-xs font-black uppercase text-red-700">View documents →</Link>}</div>;
}
