import { Schema, model, models } from "mongoose";
const coaDocumentSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
  productName: { type: String, required: true }, lotNumber: { type: String, required: true, uppercase: true, trim: true, index: true },
  testingDate: { type: Date, required: true, index: true }, retestDate: Date, fileUrl: { type: String, required: true },
  published: { type: Boolean, default: false, index: true }, archivedAt: Date,
}, { timestamps: true });
coaDocumentSchema.index({ productId: 1, lotNumber: 1 }, { unique: true });
export const COADocument = models.COADocument ?? model("COADocument", coaDocumentSchema);

