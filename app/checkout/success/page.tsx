import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { ClearCart } from "@/components/checkout/clear-cart";
export const metadata: Metadata = { title: "Order Received", robots: { index: false, follow: false } };
export default function CheckoutSuccessPage() { return <div className="grid min-h-[70vh] place-items-center bg-zinc-100 px-5 text-center text-zinc-950"><ClearCart /><div className="max-w-lg rounded-2xl border border-zinc-200 bg-white p-10 shadow-lg"><CheckCircle2 className="mx-auto size-14 text-emerald-600" /><h1 className="mt-5 text-3xl font-black uppercase">Payment received</h1><p className="mt-4 leading-7 text-zinc-600">Your payment is being confirmed securely. The order is marked paid only after Stripe’s signed webhook is verified, and a confirmation email will follow.</p><div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/account/orders" className="btn-primary">View orders</Link><Link href="/shop" className="rounded-lg border border-zinc-300 px-5 py-3 text-xs font-black uppercase">Continue shopping</Link></div></div></div>; }
