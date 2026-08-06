import { Schema, model, models } from "mongoose";

const inventoryReservationSchema = new Schema({
  orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
  lines: [{ productId: { type: Schema.Types.ObjectId, ref: "Product", required: true }, variantId: { type: Schema.Types.ObjectId, required: true }, quantity: { type: Number, required: true, min: 1 }, _id: false }],
  status: { type: String, enum: ["active", "committed", "released"], default: "active", index: true },
  expiresAt: { type: Date, required: true, index: true }, releasedAt: Date,
}, { timestamps: true });
inventoryReservationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 604800 });
export const InventoryReservation = models.InventoryReservation ?? model("InventoryReservation", inventoryReservationSchema);

