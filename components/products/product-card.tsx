"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import type { StoreProduct } from "@/types/product";
import { formatMoney } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";

export function ProductCard({ product }: { product: StoreProduct }) {
  const [variantId, setVariantId] = useState(product.variants.find((variant) => variant.active)?.id ?? product.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const variant = product.variants.find((candidate) => candidate.id === variantId) ?? product.variants[0];
  const soldOut = variant.inventoryQuantity < 1;

  const handleAdd = () => {
    addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      image: variant.image ?? product.images[0],
      variantId: variant.id,
      variantName: variant.name,
      sku: variant.sku,
      unitPriceCents: variant.priceCents,
      quantity,
      maxQuantity: variant.inventoryQuantity,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white p-4 text-zinc-950 shadow-[0_12px_30px_rgba(0,0,0,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.14)]">
      <div className="relative overflow-hidden rounded-xl bg-zinc-100">
        {(product.bestSeller || product.isNew) && <span className="absolute left-3 top-3 z-10 rounded-full bg-red-700 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">{product.isNew ? "New" : "Best seller"}</span>}
        <Link href={`/products/${product.slug}`} className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700">
          <Image src={variant.image ?? product.images[0]} alt={`${product.name} research vial`} width={640} height={640} className="aspect-square w-full object-cover transition duration-500 group-hover:scale-[1.025]" sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw" />
        </Link>
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <Link href={`/products/${product.slug}`} className="min-h-14 text-center text-lg font-black uppercase leading-tight tracking-tight hover:text-red-700">{product.name}</Link>
        <p className="mb-5 line-clamp-2 min-h-10 text-center text-sm leading-5 text-zinc-500">{product.shortDescription}</p>
        <div className="mt-auto space-y-3">
          <label className="sr-only" htmlFor={`variant-${product.id}`}>Choose {product.name} variant</label>
          <select id={`variant-${product.id}`} value={variantId} onChange={(event) => setVariantId(event.target.value)} className="h-12 w-full rounded-lg border border-zinc-300 bg-white px-4 text-sm font-bold outline-none focus:border-red-700 focus:ring-2 focus:ring-red-700/20">
            {product.variants.filter((item) => item.active).map((item) => <option key={item.id} value={item.id}>{item.name} — {formatMoney(item.priceCents)}</option>)}
          </select>
          <div className="grid grid-cols-[92px_1fr] gap-3">
            <label className="sr-only" htmlFor={`quantity-${product.id}`}>Quantity</label>
            <input id={`quantity-${product.id}`} type="number" min={1} max={variant.inventoryQuantity} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(Number(event.target.value), variant.inventoryQuantity)))} className="h-12 rounded-lg border border-zinc-300 px-3 text-center font-bold outline-none focus:border-red-700 focus:ring-2 focus:ring-red-700/20" />
            <button type="button" disabled={soldOut} onClick={handleAdd} className="btn-primary flex h-12 items-center justify-center gap-2 disabled:cursor-not-allowed disabled:bg-zinc-400">
              {added ? <Check className="size-4" /> : <ShoppingCart className="size-4" />} {soldOut ? "Sold out" : added ? "Added" : "Add to cart"}
            </button>
          </div>
          <p className={`text-center text-[11px] font-bold uppercase tracking-widest ${soldOut ? "text-zinc-400" : variant.inventoryQuantity <= variant.lowStockThreshold ? "text-amber-700" : "text-emerald-700"}`}>{soldOut ? "Out of stock" : variant.inventoryQuantity <= variant.lowStockThreshold ? `Only ${variant.inventoryQuantity} left` : "In stock"}</p>
        </div>
      </div>
    </article>
  );
}
