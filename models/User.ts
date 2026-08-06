import { Schema, model, models } from "mongoose";

const addressSchema = new Schema({
  label: { type: String, default: "Home" },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  company: String,
  line1: { type: String, required: true },
  line2: String,
  city: { type: String, required: true },
  region: { type: String, required: true },
  postalCode: { type: String, required: true },
  country: { type: String, required: true, default: "US" },
  phone: String,
  isDefault: { type: Boolean, default: false },
}, { _id: true });

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["customer", "admin"], default: "customer", index: true },
  emailVerifiedAt: Date,
  verificationTokenHash: { type: String, select: false },
  verificationTokenExpiresAt: { type: Date, select: false },
  resetTokenHash: { type: String, select: false },
  resetTokenExpiresAt: { type: Date, select: false },
  disabledAt: Date,
  sessionVersion: { type: Number, default: 1 },
  addresses: { type: [addressSchema], default: [] },
  newsletterConsent: { type: Boolean, default: false },
  newsletterConsentAt: Date,
}, { timestamps: true });

userSchema.index({ email: 1 }, { unique: true });
export const User = models.User ?? model("User", userSchema);

