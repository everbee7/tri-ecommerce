import mongoose from "mongoose";
import { InventoryReservation } from "@/models/InventoryReservation";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";

export async function releaseReservation(orderId: string) {
  const reservation = await InventoryReservation.findOne({ orderId, status: "active" });
  if (!reservation) return false;
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      for (const line of reservation.lines) {
        await Product.updateOne({ _id: line.productId, "variants._id": line.variantId }, { $inc: { "variants.$.inventoryQuantity": line.quantity } }, { session });
      }
      await InventoryReservation.updateOne({ _id: reservation._id, status: "active" }, { $set: { status: "released", releasedAt: new Date() } }, { session });
      await Order.updateOne({ _id: orderId, status: "pending_payment" }, { $set: { status: "cancelled", paymentStatus: "cancelled" }, $push: { statusHistory: { status: "cancelled", note: "Checkout expired or was cancelled", actor: "system", at: new Date() } } }, { session });
    });
    return true;
  } finally { await session.endSession(); }
}

