import { env } from "@/lib/env";
import { connectToDatabase } from "@/lib/db";
import { Product } from "@/models/Product";
import { seedProducts } from "@/data/seed-products";
import type { StoreProduct } from "@/types/product";

export type ProductFilters = {
  query?: string;
  category?: string;
  collection?: string;
  availability?: string;
  sort?: string;
};

function normalizeMongoProduct(raw: Record<string, unknown>): StoreProduct {
  const variants = (raw.variants as Array<Record<string, unknown>>).map((variant) => ({
    id: String(variant._id),
    name: String(variant.name),
    strength: Number(variant.strength),
    unit: String(variant.unit),
    sku: String(variant.sku),
    priceCents: Number(variant.priceCents),
    compareAtPriceCents: variant.compareAtPriceCents ? Number(variant.compareAtPriceCents) : undefined,
    inventoryQuantity: Number(variant.inventoryQuantity),
    lowStockThreshold: Number(variant.lowStockThreshold),
    weightGrams: Number(variant.weightGrams),
    active: Boolean(variant.active),
    image: variant.image ? String(variant.image) : undefined,
  }));

  return {
    id: String(raw._id),
    name: String(raw.name),
    slug: String(raw.slug),
    shortDescription: String(raw.shortDescription),
    description: String(raw.description),
    images: raw.images as string[],
    category: String(raw.category),
    collection: String(raw.collection),
    tags: raw.tags as string[],
    featured: Boolean(raw.featured),
    bestSeller: Boolean(raw.bestSeller),
    isNew: Boolean(raw.isNew),
    active: Boolean(raw.active),
    seoTitle: String(raw.seoTitle ?? raw.name),
    seoDescription: String(raw.seoDescription ?? raw.shortDescription),
    disclaimer: String(raw.disclaimer),
    storageInformation: String(raw.storageInformation ?? ""),
    variants,
  };
}

function filterLocal(products: StoreProduct[], filters: ProductFilters) {
  let result = products.filter((product) => product.active);
  const query = filters.query?.trim().toLowerCase();
  if (query) {
    result = result.filter((product) =>
      [product.name, product.description, product.category, product.collection, ...product.tags, ...product.variants.map((v) => `${v.sku} ${v.name}`)]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }
  if (filters.category && filters.category !== "all") result = result.filter((p) => p.category.toLowerCase() === filters.category?.toLowerCase());
  if (filters.collection && filters.collection !== "all") result = result.filter((p) => p.collection.toLowerCase() === filters.collection?.toLowerCase());
  if (filters.availability === "in-stock") result = result.filter((p) => p.variants.some((v) => v.inventoryQuantity > 0));

  return [...result].sort((a, b) => {
    const aPrice = a.variants[0]?.priceCents ?? 0;
    const bPrice = b.variants[0]?.priceCents ?? 0;
    switch (filters.sort) {
      case "price-asc": return aPrice - bPrice;
      case "price-desc": return bPrice - aPrice;
      case "name": return a.name.localeCompare(b.name);
      case "newest": return Number(b.isNew) - Number(a.isNew);
      case "best-selling": return Number(b.bestSeller) - Number(a.bestSeller);
      default: return Number(b.featured) - Number(a.featured);
    }
  });
}

export async function getProducts(filters: ProductFilters = {}): Promise<StoreProduct[]> {
  if (!env.MONGODB_URI) return filterLocal(seedProducts, filters);
  try {
    await connectToDatabase();
    const raw = await Product.find({ active: true }).lean();
    return filterLocal(raw.map((product) => normalizeMongoProduct(product as unknown as Record<string, unknown>)), filters);
  } catch (error) {
    console.error("Product database unavailable; using bundled catalog", error instanceof Error ? error.message : "Unknown error");
    return filterLocal(seedProducts, filters);
  }
}

export async function getProductBySlug(slug: string) {
  const products = await getProducts();
  return products.find((product) => product.slug === slug) ?? null;
}

export async function getVariant(productId: string, variantId: string) {
  const products = await getProducts();
  const product = products.find((candidate) => candidate.id === productId || candidate.slug === productId);
  const variant = product?.variants.find((candidate) => candidate.id === variantId);
  return product && variant ? { product, variant } : null;
}
