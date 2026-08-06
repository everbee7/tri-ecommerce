export type ProductVariant = {
  id: string;
  name: string;
  strength: number;
  unit: string;
  sku: string;
  priceCents: number;
  compareAtPriceCents?: number;
  inventoryQuantity: number;
  lowStockThreshold: number;
  weightGrams: number;
  active: boolean;
  image?: string;
};

export type StoreProduct = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  images: string[];
  category: string;
  collection: string;
  tags: string[];
  featured: boolean;
  bestSeller: boolean;
  isNew: boolean;
  active: boolean;
  seoTitle: string;
  seoDescription: string;
  disclaimer: string;
  storageInformation: string;
  variants: ProductVariant[];
};

