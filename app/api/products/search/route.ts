import { NextResponse } from "next/server";
import { z } from "zod";
import { getProducts } from "@/lib/products";

const querySchema = z.string().trim().min(2).max(80);

export async function GET(request: Request) {
  const parsed = querySchema.safeParse(new URL(request.url).searchParams.get("q") ?? "");
  if (!parsed.success) return NextResponse.json({ suggestions: [] });
  const products = (await getProducts({ query: parsed.data })).slice(0, 6);
  return NextResponse.json({ suggestions: products.map((product) => ({ id: product.id, name: product.name, slug: product.slug, image: product.images[0], priceCents: Math.min(...product.variants.map((variant) => variant.priceCents)) })) });
}

