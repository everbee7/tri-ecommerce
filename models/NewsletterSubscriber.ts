import { Schema, model, models } from "mongoose";

const newsletterSubscriberSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  consentAt: { type: Date, required: true, default: Date.now },
  source: { type: String, required: true, default: "website" },
  active: { type: Boolean, default: true },
  unsubscribeTokenHash: { type: String, required: true, select: false },
}, { timestamps: true });

newsletterSubscriberSchema.index({ email: 1 }, { unique: true });
export const NewsletterSubscriber = models.NewsletterSubscriber ?? model("NewsletterSubscriber", newsletterSubscriberSchema);

