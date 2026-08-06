import { Schema, model, models, type InferSchemaType } from "mongoose";

const variantSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    strength: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true, trim: true },
    sku: { type: String, required: true, uppercase: true, trim: true },
    priceCents: { type: Number, required: true, min: 0 },
    compareAtPriceCents: { type: Number, min: 0 },
    inventoryQuantity: { type: Number, required: true, min: 0, default: 0 },
    reservedQuantity: { type: Number, required: true, min: 0, default: 0, select: false },
    lowStockThreshold: { type: Number, required: true, min: 0, default: 5 },
    weightGrams: { type: Number, required: true, min: 0, default: 0 },
    active: { type: Boolean, default: true },
    image: String,
  },
  { _id: true },
);

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, required: true },
    description: { type: String, required: true },
    images: { type: [String], default: [] },
    category: { type: String, required: true, index: true },
    collection: { type: String, required: true, index: true },
    tags: { type: [String], default: [] },
    featured: { type: Boolean, default: false, index: true },
    bestSeller: { type: Boolean, default: false, index: true },
    isNew: { type: Boolean, default: false, index: true },
    active: { type: Boolean, default: true, index: true },
    seoTitle: String,
    seoDescription: String,
    relatedProducts: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    relatedCOADocuments: [{ type: Schema.Types.ObjectId, ref: "COADocument" }],
    disclaimer: { type: String, default: "Research Use Only. Not for Human Consumption." },
    storageInformation: String,
    variants: { type: [variantSchema], required: true, validate: [(value: unknown[]) => value.length > 0, "At least one variant is required"] },
  },
  { timestamps: true, suppressReservedKeysWarning: true },
);

productSchema.index({ name: "text", description: "text", tags: "text", "variants.sku": "text" });
productSchema.index({ active: 1, category: 1, createdAt: -1 });
productSchema.index({ "variants.sku": 1 }, { unique: true });

export type ProductDocument = InferSchemaType<typeof productSchema>;
export const Product = models.Product ?? model("Product", productSchema);
