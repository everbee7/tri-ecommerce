import { NextResponse } from "next/server";
import { z } from "zod";
import { getProducts } from "@/lib/products";
import { calculateCartSummary } from "@/lib/cart-totals";

const cartSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1),
    variantId: z.string().min(1),
    quantity: z.number().int().min(1).max(25),
  })).max(50),
  discountCode: z.string().trim().max(40).optional().default(""),
});

export async function POST(request: Request) {
  const parsed = cartSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart", issues: parsed.error.issues }, { status: 400 });
  const products = await getProducts();
  const validatedItems = parsed.data.items.flatMap((line) => {
    const product = products.find((candidate) => candidate.id === line.productId || candidate.slug === line.productId);
    const variant = product?.variants.find((candidate) => candidate.id === line.variantId && candidate.active);
    if (!product || !variant || variant.inventoryQuantity < 1) return [];
    const quantity = Math.min(line.quantity, variant.inventoryQuantity, 25);
    return [{
      key: `${product.id}:${variant.id}`,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      image: variant.image ?? product.images[0],
      variantId: variant.id,
      variantName: variant.name,
      sku: variant.sku,
      unitPriceCents: variant.priceCents,
      quantity,
      maxQuantity: variant.inventoryQuantity,
    }];
  });
  const subtotalCents = validatedItems.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
  const normalizedCode = parsed.data.discountCode.toUpperCase();
  const { discountCents, shippingCents, taxCents, totalCents, eligible } = calculateCartSummary(subtotalCents, normalizedCode);
  return NextResponse.json({
    items: validatedItems,
    summary: {
      subtotalCents,
      discountCents,
      shippingCents,
      taxCents,
      totalCents,
      discountMessage: normalizedCode ? eligible ? "LAB10 applied: 10% off." : "This code is invalid or does not meet its minimum." : undefined,
    },
  });
}
