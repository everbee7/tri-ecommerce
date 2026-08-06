import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
export const metadata: Metadata = { title: "Secure Checkout", robots: { index: false, follow: false } };
export default function CheckoutPage() { return <Suspense><CheckoutForm /></Suspense>; }

