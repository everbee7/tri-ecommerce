import "dotenv/config";
import { connectToDatabase } from "../lib/db";
import { Product } from "../models/Product";
import { seedProducts } from "../data/seed-products";
import { User } from "../models/User";
import bcrypt from "bcryptjs";

async function seed() {
  await connectToDatabase();
  await Product.deleteMany({ slug: { $in: seedProducts.map((product) => product.slug) } });
  await Product.insertMany(seedProducts.map((seedProduct) => {
    const { id, variants, ...product } = seedProduct;
    void id;
    return { ...product, variants: variants.map((seedVariant) => { const { id: variantId, ...variant } = seedVariant; void variantId; return { ...variant, reservedQuantity: 0 }; }) };
  }));
  await Product.syncIndexes();
  const developmentPassword = process.env.SEED_PASSWORD ?? "ResearchOnly1!";
  const passwordHash = await bcrypt.hash(developmentPassword, 12);
  await User.updateOne({ email: "admin@tristate.test" }, { $set: { name: "Development Admin", passwordHash, role: "admin", emailVerifiedAt: new Date(), disabledAt: null }, $setOnInsert: { sessionVersion: 1 } }, { upsert: true });
  await User.updateOne({ email: "customer@tristate.test" }, { $set: { name: "Development Customer", passwordHash, role: "customer", emailVerifiedAt: new Date(), disabledAt: null }, $setOnInsert: { sessionVersion: 1 } }, { upsert: true });
  console.log(`Seeded ${seedProducts.length} products, development admin/customer, and synchronized indexes.`);
}

seed().then(() => process.exit(0)).catch((error: unknown) => { console.error(error instanceof Error ? error.message : error); process.exit(1); });
