import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { releaseReservation } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";
import { InventoryReservation } from "@/models/InventoryReservation";
import { Order } from "@/models/Order";
import { WebhookEvent } from "@/models/WebhookEvent";

export async function POST(request: Request) {
  if (!env.STRIPE_WEBHOOK_SECRET || !env.MONGODB_URI) return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 });
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  let event: Stripe.Event;
  try { event = getStripe().webhooks.constructEvent(await request.text(), signature, env.STRIPE_WEBHOOK_SECRET); }
  catch { return NextResponse.json({ error: "Invalid signature" }, { status: 400 }); }
  await connectToDatabase();
  try { await WebhookEvent.create({ provider: "stripe", eventId: event.id, type: event.type, payloadCreatedAt: new Date(event.created * 1000) }); }
  catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === 11000) return NextResponse.json({ received: true, duplicate: true });
    throw error;
  }
  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const checkout = event.data.object as Stripe.Checkout.Session;
      const orderId = checkout.metadata?.orderId;
      if (orderId && checkout.payment_status === "paid") {
        await Order.updateOne({ _id: orderId, paymentStatus: { $ne: "paid" } }, { $set: { status: "paid", paymentStatus: "paid", stripePaymentIntentId: String(checkout.payment_intent ?? ""), totalCents: checkout.amount_total ?? undefined, taxCents: checkout.total_details?.amount_tax ?? 0 }, $push: { statusHistory: { status: "paid", note: "Verified Stripe webhook", actor: "stripe", at: new Date() } } });
        await InventoryReservation.updateOne({ orderId, status: "active" }, { $set: { status: "committed" } });
      }
    }
    if (event.type === "checkout.session.expired") {
      const checkout = event.data.object as Stripe.Checkout.Session;
      if (checkout.metadata?.orderId) await releaseReservation(checkout.metadata.orderId);
    }
    if (event.type === "payment_intent.payment_failed") {
      const intent = event.data.object as Stripe.PaymentIntent;
      if (intent.metadata.orderId) { await Order.updateOne({ _id: intent.metadata.orderId }, { $set: { status: "failed", paymentStatus: "failed" }, $push: { statusHistory: { status: "failed", note: "Stripe payment failed", actor: "stripe", at: new Date() } } }); await releaseReservation(intent.metadata.orderId); }
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    await WebhookEvent.deleteOne({ provider: "stripe", eventId: event.id });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Webhook processing failed" }, { status: 500 });
  }
}

