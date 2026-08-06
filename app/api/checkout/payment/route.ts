import mongoose, { Types } from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { InventoryReservation } from "@/models/InventoryReservation";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { calculateCartSummary } from "@/lib/cart-totals";

const address = z.object({ firstName: z.string().trim().min(1).max(60), lastName: z.string().trim().min(1).max(60), company: z.string().trim().max(80).optional(), line1: z.string().trim().min(2).max(100), line2: z.string().trim().max(100).optional(), city: z.string().trim().min(2).max(80), region: z.string().trim().min(2).max(80), postalCode: z.string().trim().min(3).max(20), country: z.string().length(2).default("US"), phone: z.string().trim().max(30).optional() });
const schema = z.object({ email: z.email().max(254), shippingAddress: address, billingAddress: address.optional(), items: z.array(z.object({ productId: z.string(), variantId: z.string(), quantity: z.number().int().min(1).max(25) })).min(1).max(50), discountCode: z.string().trim().max(40).optional().default("") });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Checkout details are invalid.", issues: parsed.error.issues }, { status: 400 });
  if (!env.MONGODB_URI || !env.STRIPE_SECRET_KEY) return NextResponse.json({ message: "Checkout is not configured." }, { status: 503 });
  await connectToDatabase();
  const customerSession = await auth();
  const dbSession = await mongoose.startSession();
  let orderId = "";
  let orderNumber = "";
  let orderTotal = 0;
  let discountCents = 0;
  const snapshots: Array<{ productId: Types.ObjectId; variantId: Types.ObjectId; productName: string; variantName: string; sku: string; image?: string; quantity: number; unitPriceCents: number; lineTotalCents: number }> = [];
  try {
    await dbSession.withTransaction(async () => {
      for (const line of parsed.data.items) {
        if (!Types.ObjectId.isValid(line.productId) || !Types.ObjectId.isValid(line.variantId)) throw new Error("Run the database seed before checkout.");
        const product = await Product.findOne({ _id: line.productId, active: true, variants: { $elemMatch: { _id: line.variantId, active: true, inventoryQuantity: { $gte: line.quantity } } } }).session(dbSession);
        const variant = product?.variants.id(line.variantId);
        if (!product || !variant) throw new Error("A cart item is unavailable or has insufficient inventory.");
        const updated = await Product.updateOne({ _id: product._id, variants: { $elemMatch: { _id: variant._id, inventoryQuantity: { $gte: line.quantity } } } }, { $inc: { "variants.$.inventoryQuantity": -line.quantity } }, { session: dbSession });
        if (updated.modifiedCount !== 1) throw new Error("Inventory changed. Review your cart and try again.");
        snapshots.push({ productId: product._id, variantId: variant._id, productName: product.name, variantName: variant.name, sku: variant.sku, image: variant.image ?? product.images[0], quantity: line.quantity, unitPriceCents: variant.priceCents, lineTotalCents: variant.priceCents * line.quantity });
      }
      const subtotalCents = snapshots.reduce((sum, line) => sum + line.lineTotalCents, 0);
      const totals = calculateCartSummary(subtotalCents, parsed.data.discountCode);
      discountCents = totals.discountCents;
      const shippingCents = totals.shippingCents;
      orderTotal = totals.totalCents;
      orderNumber = `TSC-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000).toString().padStart(3, "0")}`;
      const created = await Order.create([{ orderNumber, userId: customerSession?.user?.id || undefined, customerName: `${parsed.data.shippingAddress.firstName} ${parsed.data.shippingAddress.lastName}`, customerEmail: parsed.data.email.toLowerCase(), phone: parsed.data.shippingAddress.phone, shippingAddress: parsed.data.shippingAddress, billingAddress: parsed.data.billingAddress ?? parsed.data.shippingAddress, items: snapshots, subtotalCents, discountCode: discountCents ? parsed.data.discountCode.toUpperCase() : undefined, discountCents, shippingCents, taxCents: 0, totalCents: orderTotal, currency: "usd", statusHistory: [{ status: "pending_payment", at: new Date(), actor: "customer" }] }], { session: dbSession });
      orderId = String(created[0]._id);
      await InventoryReservation.create([{ orderId: created[0]._id, lines: snapshots.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })), expiresAt: new Date(Date.now() + 31 * 60_000) }], { session: dbSession });
    });
  } catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : "Checkout could not be created." }, { status: 409 }); }
  finally { await dbSession.endSession(); }

  try {
    const stripe = getStripe();
    const coupon = discountCents ? await stripe.coupons.create({ amount_off: discountCents, currency: "usd", duration: "once", name: parsed.data.discountCode.toUpperCase(), metadata: { orderId } }, { idempotencyKey: `coupon-${orderId}` }) : undefined;
    const checkout = await stripe.checkout.sessions.create({ mode: "payment", customer_email: parsed.data.email, client_reference_id: orderId, metadata: { orderId, orderNumber }, line_items: snapshots.map((line) => ({ quantity: line.quantity, price_data: { currency: "usd", unit_amount: line.unitPriceCents, product_data: { name: line.productName, description: line.variantName, metadata: { sku: line.sku } } } })), ...(coupon ? { discounts: [{ coupon: coupon.id }] } : {}), shipping_options: orderTotal - snapshots.reduce((sum, line) => sum + line.lineTotalCents, 0) + discountCents === 0 ? [] : [{ shipping_rate_data: { display_name: "Standard shipping", type: "fixed_amount", fixed_amount: { amount: 1299, currency: "usd" }, delivery_estimate: { minimum: { unit: "business_day", value: 3 }, maximum: { unit: "business_day", value: 7 } } } }], success_url: `${env.NEXT_PUBLIC_SITE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`, cancel_url: `${env.NEXT_PUBLIC_SITE_URL}/checkout?cancelled=true`, expires_at: Math.floor(Date.now() / 1000) + 30 * 60, payment_intent_data: { metadata: { orderId, orderNumber } } }, { idempotencyKey: `checkout-${orderId}` });
    await Order.updateOne({ _id: orderId }, { $set: { stripeCheckoutSessionId: checkout.id } });
    return NextResponse.json({ url: checkout.url });
  } catch (error) {
    const { releaseReservation } = await import("@/lib/orders"); await releaseReservation(orderId);
    return NextResponse.json({ message: error instanceof Error ? error.message : "Payment service unavailable." }, { status: 502 });
  }
}
