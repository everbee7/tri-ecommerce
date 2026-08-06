"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  key: string;
  productId: string;
  productSlug: string;
  productName: string;
  image: string;
  variantId: string;
  variantName: string;
  sku: string;
  unitPriceCents: number;
  quantity: number;
  maxQuantity: number;
};

type CartState = {
  isOpen: boolean;
  items: CartLine[];
  discountCode: string;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartLine, "key">) => void;
  removeItem: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  replaceItems: (items: CartLine[]) => void;
  setDiscountCode: (code: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      isOpen: false,
      items: [],
      discountCode: "",
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      addItem: (item) => set((state) => {
        const key = `${item.productId}:${item.variantId}`;
        const existing = state.items.find((line) => line.key === key);
        const items = existing
          ? state.items.map((line) => line.key === key
            ? { ...line, quantity: Math.min(line.quantity + item.quantity, item.maxQuantity) }
            : line)
          : [...state.items, { ...item, key, quantity: Math.min(item.quantity, item.maxQuantity) }];
        return { items, isOpen: true };
      }),
      removeItem: (key) => set((state) => ({ items: state.items.filter((line) => line.key !== key) })),
      setQuantity: (key, quantity) => set((state) => ({
        items: state.items.map((line) => line.key === key
          ? { ...line, quantity: Math.max(1, Math.min(quantity, line.maxQuantity)) }
          : line),
      })),
      replaceItems: (items) => set({ items }),
      setDiscountCode: (discountCode) => set({ discountCode }),
      clear: () => set({ items: [], discountCode: "" }),
    }),
    {
      name: "tsc-cart-v1",
      partialize: (state) => ({ items: state.items, discountCode: state.discountCode }),
    },
  ),
);

