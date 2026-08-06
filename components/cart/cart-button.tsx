"use client";

import { ShoppingCart } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";

export function CartButton() {
  const { items, openCart } = useCartStore();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <button type="button" onClick={openCart} className="relative rounded-md p-2 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500" aria-label={`Open cart, ${count} items`}>
      <ShoppingCart className="size-5" aria-hidden="true" />
      <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-red-700 px-1 text-[10px] font-black text-white">{count}</span>
    </button>
  );
}
