import { Schema, model, models } from "mongoose";
const webhookEventSchema = new Schema({ provider: { type: String, required: true }, eventId: { type: String, required: true }, type: { type: String, required: true }, processedAt: { type: Date, default: Date.now }, payloadCreatedAt: Date }, { timestamps: true });
webhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });
export const WebhookEvent = models.WebhookEvent ?? model("WebhookEvent", webhookEventSchema);

