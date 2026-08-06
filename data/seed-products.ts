import type { StoreProduct } from "@/types/product";

type SeedInput = {
  name: string;
  slug: string;
  category: string;
  collection?: string;
  strength: number;
  unit: string;
  priceCents: number;
  sku: string;
  featured?: boolean;
  bestSeller?: boolean;
  isNew?: boolean;
  compareAtPriceCents?: number;
  secondVariant?: { strength: number; priceCents: number; sku: string };
};

const makeProduct = (input: SeedInput, index: number): StoreProduct => ({
  id: `seed-product-${index + 1}`,
  name: input.name,
  slug: input.slug,
  shortDescription: `High-purity ${input.name} prepared for qualified laboratory research.`,
  description: `${input.name} is supplied as a clearly labeled research compound for controlled in-vitro and analytical laboratory use. Every batch is documented for identity and purity.`,
  images: ["/images/research-vial.png"],
  category: input.category,
  collection: input.collection ?? "Peptides",
  tags: [input.category.toLowerCase(), input.collection?.toLowerCase() ?? "peptides", "research"],
  featured: input.featured ?? false,
  bestSeller: input.bestSeller ?? false,
  isNew: input.isNew ?? false,
  active: true,
  seoTitle: `${input.name} | Tri-State Compounds`,
  seoDescription: `${input.name} research compound with batch-level quality documentation.`,
  disclaimer: "Research Use Only. Not for Human Consumption.",
  storageInformation: "Store in a cool, dry place. Follow the lot-specific handling documentation supplied with the product.",
  variants: [
    {
      id: `${input.slug}-${input.strength}${input.unit}`,
      name: `${input.strength}${input.unit}`,
      strength: input.strength,
      unit: input.unit,
      sku: input.sku,
      priceCents: input.priceCents,
      compareAtPriceCents: input.compareAtPriceCents,
      inventoryQuantity: 48 - index,
      lowStockThreshold: 8,
      weightGrams: 22,
      active: true,
      image: "/images/research-vial.png",
    },
    ...(input.secondVariant
      ? [{
          id: `${input.slug}-${input.secondVariant.strength}${input.unit}`,
          name: `${input.secondVariant.strength}${input.unit}`,
          strength: input.secondVariant.strength,
          unit: input.unit,
          sku: input.secondVariant.sku,
          priceCents: input.secondVariant.priceCents,
          inventoryQuantity: 30,
          lowStockThreshold: 8,
          weightGrams: 22,
          active: true,
          image: "/images/research-vial.png",
        }]
      : []),
  ],
});

export const seedProducts: StoreProduct[] = [
  { name: "NAD+", slug: "nad-plus", category: "Peptides", strength: 500, unit: "mg", priceCents: 5999, sku: "TSC-NAD-500", featured: true, bestSeller: true },
  { name: "TB-500", slug: "tb-500", category: "Peptides", strength: 10, unit: "mg", priceCents: 5999, sku: "TSC-TB500-10", featured: true, secondVariant: { strength: 20, priceCents: 9999, sku: "TSC-TB500-20" } },
  { name: "Tesamorelin", slug: "tesamorelin", category: "Peptides", strength: 10, unit: "mg", priceCents: 7999, sku: "TSC-TESA-10", featured: true, isNew: true },
  { name: "Reconstitution Solution", slug: "reconstitution-solution", category: "Accessories", strength: 10, unit: "ml", priceCents: 1499, sku: "TSC-RECON-10", featured: true },
  { name: "CJC-1295 / Ipamorelin", slug: "cjc-1295-ipamorelin", category: "Stacks", collection: "Stacks", strength: 20, unit: "mg", priceCents: 13999, sku: "TSC-CJCIPA-20", bestSeller: true },
  { name: "Ipamorelin", slug: "ipamorelin", category: "Peptides", strength: 10, unit: "mg", priceCents: 5999, sku: "TSC-IPA-10" },
  { name: "Glow Blend", slug: "glow-blend", category: "Stacks", collection: "Stacks", strength: 70, unit: "mg", priceCents: 12999, sku: "TSC-GLOW-70", featured: true, bestSeller: true },
  { name: "Klow Blend", slug: "klow-blend", category: "Stacks", collection: "Stacks", strength: 80, unit: "mg", priceCents: 14999, sku: "TSC-KLOW-80", isNew: true },
  { name: "TSC-RT3", slug: "tsc-rt3", category: "Stacks", collection: "Stacks", strength: 20, unit: "mg", priceCents: 16999, sku: "TSC-RT3-20", compareAtPriceCents: 18999, bestSeller: true },
  { name: "ARA-290", slug: "ara-290", category: "Peptides", strength: 10, unit: "mg", priceCents: 4999, sku: "TSC-ARA290-10", isNew: true },
].map(makeProduct);

