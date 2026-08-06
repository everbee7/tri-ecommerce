import { NextResponse } from "next/server";
import { getProducts } from "@/lib/products";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const products = await getProducts({
    query: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    collection: searchParams.get("collection") ?? undefined,
    availability: searchParams.get("availability") ?? undefined,
    sort: searchParams.get("sort") ?? undefined,
  });
  return NextResponse.json({ products, count: products.length });
}

