import { Schema, model, models } from "mongoose";
const contactSubmissionSchema = new Schema({ name: { type: String, required: true }, email: { type: String, required: true, lowercase: true }, phone: String, subject: { type: String, required: true }, message: { type: String, required: true }, status: { type: String, enum: ["new", "read", "closed"], default: "new", index: true }, ipHash: String }, { timestamps: true });
contactSubmissionSchema.index({ createdAt: -1 });
export const ContactSubmission = models.ContactSubmission ?? model("ContactSubmission", contactSubmissionSchema);

