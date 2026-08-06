import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { NewsletterSubscriber } from "@/models/NewsletterSubscriber";

const schema = z.object({ email: z.email().max(254).transform((value) => value.toLowerCase()), source: z.string().max(40).default("website") });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
  if (!env.MONGODB_URI) return NextResponse.json({ message: "Newsletter storage is not configured yet." }, { status: 503 });
  await connectToDatabase();
  const token = randomBytes(32).toString("hex");
  await NewsletterSubscriber.updateOne(
    { email: parsed.data.email },
    { $setOnInsert: { consentAt: new Date(), source: parsed.data.source, unsubscribeTokenHash: createHash("sha256").update(token).digest("hex") }, $set: { active: true } },
    { upsert: true },
  );
  return NextResponse.json({ message: "You’re subscribed. Watch your inbox." }, { status: 201 });
}

