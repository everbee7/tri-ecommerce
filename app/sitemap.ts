import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/products";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const products = await getProducts();
  const staticEntries: MetadataRoute.Sitemap = ["", "/shop", "/about", "/faq", "/contact", "/coa", "/calculator", "/research"].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "/shop" ? "daily" : "monthly",
    priority: path === "" ? 1 : .7,
  }));
  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${base}/products/${product.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: .8,
  }));
  return [...staticEntries, ...productEntries];
}
