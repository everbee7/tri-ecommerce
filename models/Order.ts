import { Schema, model, models } from "mongoose";

const addressSnapshotSchema = new Schema({
  firstName: { type: String, required: true }, lastName: { type: String, required: true }, company: String,
  line1: { type: String, required: true }, line2: String, city: { type: String, required: true },
  region: { type: String, required: true }, postalCode: { type: String, required: true }, country: { type: String, required: true }, phone: String,
}, { _id: false });
const orderItemSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true }, variantId: { type: Schema.Types.ObjectId, required: true },
  productName: { type: String, required: true }, variantName: { type: String, required: true }, sku: { type: String, required: true }, image: String,
  quantity: { type: Number, required: true, min: 1 }, unitPriceCents: { type: Number, required: true, min: 0 }, lineTotalCents: { type: Number, required: true, min: 0 },
}, { _id: false });
const statusHistorySchema = new Schema({ status: { type: String, required: true }, note: String, at: { type: Date, default: Date.now }, actor: String }, { _id: false });
const orderSchema = new Schema({
  orderNumber: { type: String, required: true, unique: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", index: true }, customerName: { type: String, required: true }, customerEmail: { type: String, required: true, lowercase: true, index: true }, phone: String,
  shippingAddress: { type: addressSnapshotSchema, required: true }, billingAddress: { type: addressSnapshotSchema, required: true }, items: { type: [orderItemSchema], required: true },
  subtotalCents: { type: Number, required: true }, discountCode: String, discountCents: { type: Number, required: true, default: 0 }, shippingCents: { type: Number, required: true }, taxCents: { type: Number, required: true, default: 0 }, totalCents: { type: Number, required: true }, currency: { type: String, default: "usd" },
  status: { type: String, enum: ["pending_payment", "paid", "processing", "shipped", "delivered", "cancelled", "refunded", "partially_refunded", "failed"], default: "pending_payment", index: true },
  paymentStatus: { type: String, default: "unpaid", index: true }, fulfillmentStatus: { type: String, default: "unfulfilled" }, statusHistory: { type: [statusHistorySchema], default: [] },
  stripeCheckoutSessionId: { type: String, unique: true, sparse: true }, stripePaymentIntentId: { type: String, sparse: true }, trackingNumber: String, trackingUrl: String,
}, { timestamps: true });
orderSchema.index({ createdAt: -1, status: 1 });
export const Order = models.Order ?? model("Order", orderSchema);

