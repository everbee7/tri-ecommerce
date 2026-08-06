"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useCartStore } from "@/stores/cart-store";
import { formatMoney } from "@/lib/utils";

type ValidatedSummary = {
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  discountMessage?: string;
};

export function CartDrawer() {
  const { isOpen, closeCart, items, removeItem, setQuantity, replaceItems, discountCode, setDiscountCode } = useCartStore();
  const [code, setCode] = useState(discountCode);
  const [summary, setSummary] = useState<ValidatedSummary | null>(null);
  const localSubtotal = useMemo(() => items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0), [items]);

  useEffect(() => {
    if (!isOpen || items.length === 0) return;
    const controller = new AbortController();
    fetch("/api/cart/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
        discountCode,
      }),
      signal: controller.signal,
    })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Cart validation failed")))
      .then((data: { items: typeof items; summary: ValidatedSummary }) => {
        if (JSON.stringify(data.items) !== JSON.stringify(items)) replaceItems(data.items);
        setSummary(data.summary);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name !== "AbortError") console.error(error.message);
      })
    return () => controller.abort();
  }, [discountCode, isOpen, items, replaceItems]);

  const applyDiscount = () => setDiscountCode(code.trim().toUpperCase());
  const displaySummary = summary ?? {
    subtotalCents: localSubtotal,
    discountCents: 0,
    shippingCents: localSubtotal >= 15000 ? 0 : 1299,
    taxCents: 0,
    totalCents: localSubtotal + (localSubtotal >= 15000 ? 0 : 1299),
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] data-[state=open]:animate-fade-in" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[480px] flex-col bg-white text-zinc-950 shadow-2xl outline-none data-[state=open]:animate-slide-in-right motion-reduce:animate-none">
          <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-6">
            <Dialog.Title className="text-2xl font-black uppercase tracking-tight">Your cart</Dialog.Title>
            <Dialog.Close className="rounded-full p-2 transition hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700" aria-label="Close cart">
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto px-6" aria-live="polite">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <ShoppingBag className="size-12 text-zinc-300" aria-hidden="true" />
                <div>
                  <p className="font-bold">Your cart is empty.</p>
                  <p className="mt-1 text-sm text-zinc-500">Research essentials are waiting in the catalog.</p>
                </div>
                <Dialog.Close asChild><Link href="/shop" className="btn-primary">Shop products</Link></Dialog.Close>
              </div>
            ) : items.map((item) => (
              <article key={item.key} className="grid grid-cols-[74px_1fr_auto] gap-4 border-b border-zinc-200 py-5">
                <Image src={item.image} alt="" width={74} height={74} className="aspect-square rounded-lg object-cover" />
                <div>
                  <Link href={`/products/${item.productSlug}`} onClick={closeCart} className="font-extrabold hover:text-red-700">{item.productName}</Link>
                  <p className="mt-1 text-sm text-zinc-500">{item.variantName} · {item.sku}</p>
                  <div className="mt-3 flex w-fit items-center rounded-lg border border-zinc-300">
                    <button type="button" aria-label={`Decrease ${item.productName} quantity`} className="p-2 hover:bg-zinc-100" onClick={() => setQuantity(item.key, item.quantity - 1)}><Minus className="size-3.5" /></button>
                    <span className="min-w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button type="button" aria-label={`Increase ${item.productName} quantity`} className="p-2 hover:bg-zinc-100" onClick={() => setQuantity(item.key, item.quantity + 1)}><Plus className="size-3.5" /></button>
                  </div>
                  <button type="button" onClick={() => removeItem(item.key)} className="mt-2 text-xs font-bold uppercase text-red-700 hover:text-red-900">Remove</button>
                </div>
                <p className="font-extrabold">{formatMoney(item.unitPriceCents * item.quantity)}</p>
              </article>
            ))}
          </div>

          {items.length > 0 && (
            <div className="border-t border-zinc-200 bg-zinc-50 px-6 py-5">
              <div className="mb-4 flex gap-2">
                <label htmlFor="discount-code" className="sr-only">Discount code</label>
                <input id="discount-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="Discount code" className="h-12 min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-4 text-sm outline-none focus:border-red-700 focus:ring-2 focus:ring-red-700/20" />
                <button type="button" onClick={applyDiscount} className="btn-primary h-12 px-5">Apply</button>
              </div>
              {displaySummary.discountMessage && <p className="mb-3 text-sm font-semibold text-red-700">{displaySummary.discountMessage}</p>}
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-zinc-500">Subtotal</dt><dd>{formatMoney(displaySummary.subtotalCents)}</dd></div>
                {displaySummary.discountCents > 0 && <div className="flex justify-between text-red-700"><dt>Discount</dt><dd>−{formatMoney(displaySummary.discountCents)}</dd></div>}
                <div className="flex justify-between"><dt className="text-zinc-500">Estimated shipping</dt><dd>{displaySummary.shippingCents === 0 ? "Free" : formatMoney(displaySummary.shippingCents)}</dd></div>
                <div className="flex justify-between"><dt className="text-zinc-500">Estimated tax</dt><dd>{formatMoney(displaySummary.taxCents)}</dd></div>
                <div className="mt-3 flex justify-between border-t border-zinc-300 pt-3 text-xl font-black uppercase"><dt>Total</dt><dd>{formatMoney(displaySummary.totalCents)}</dd></div>
              </dl>
              <Link href="/checkout" onClick={closeCart} className="btn-primary mt-5 flex h-13 w-full items-center justify-center text-center">Proceed to checkout</Link>
              <p className="mt-3 text-center text-[11px] uppercase tracking-widest text-zinc-500">Prices and inventory revalidated securely</p>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
