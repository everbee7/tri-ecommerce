"use client";

import { useState } from "react";
import { Check, Minus, Plus, ShoppingCart, Zap } from "lucide-react";
import type { StoreProduct } from "@/types/product";
import { formatMoney } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";

export function ProductPurchasePanel({ product }: { product: StoreProduct }) {
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const variant = product.variants.find((candidate) => candidate.id === variantId) ?? product.variants[0];
  const add = () => {
    addItem({ productId: product.id, productSlug: product.slug, productName: product.name, image: variant.image ?? product.images[0], variantId: variant.id, variantName: variant.name, sku: variant.sku, unitPriceCents: variant.priceCents, quantity, maxQuantity: variant.inventoryQuantity });
    setAdded(true); window.setTimeout(() => setAdded(false), 1500);
  };
  return (
    <div>
      <div className="flex items-end gap-3"><p className="text-3xl font-black">{formatMoney(variant.priceCents)}</p>{variant.compareAtPriceCents && <p className="pb-1 text-lg text-zinc-400 line-through">{formatMoney(variant.compareAtPriceCents)}</p>}</div>
      <div className="mt-7"><label htmlFor="product-variant" className="mb-2 block text-xs font-black uppercase tracking-wider">Strength / size</label><select id="product-variant" value={variantId} onChange={(event) => { setVariantId(event.target.value); setQuantity(1); }} className="h-13 w-full rounded-lg border border-zinc-300 bg-white px-4 font-bold outline-none focus:border-red-700 focus:ring-2 focus:ring-red-700/20">{product.variants.filter((item) => item.active).map((item) => <option value={item.id} key={item.id}>{item.name} — {formatMoney(item.priceCents)}</option>)}</select></div>
      <div className="mt-5 flex items-center justify-between text-sm"><p className={variant.inventoryQuantity > 0 ? "font-bold text-emerald-700" : "font-bold text-red-700"}>{variant.inventoryQuantity > 0 ? `In stock · ${variant.inventoryQuantity} available` : "Out of stock"}</p><p className="text-zinc-500">SKU: {variant.sku}</p></div>
      <div className="mt-7 grid gap-3 sm:grid-cols-[132px_1fr]">
        <div className="flex h-14 items-center rounded-lg border border-zinc-300"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="grid h-full w-11 place-items-center" aria-label="Decrease quantity"><Minus className="size-4" /></button><span className="flex-1 text-center font-black">{quantity}</span><button onClick={() => setQuantity(Math.min(variant.inventoryQuantity, quantity + 1))} className="grid h-full w-11 place-items-center" aria-label="Increase quantity"><Plus className="size-4" /></button></div>
        <button type="button" onClick={add} disabled={variant.inventoryQuantity < 1} className="btn-primary flex h-14 items-center justify-center gap-2 text-sm disabled:bg-zinc-400">{added ? <Check className="size-5" /> : <ShoppingCart className="size-5" />}{added ? "Added to cart" : "Add to cart"}</button>
      </div>
      <button type="button" onClick={add} disabled={variant.inventoryQuantity < 1} className="mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-lg border-2 border-black text-sm font-black uppercase transition hover:bg-black hover:text-white disabled:border-zinc-300 disabled:text-zinc-400"><Zap className="size-4" /> Buy now</button>
    </div>
  );
}

