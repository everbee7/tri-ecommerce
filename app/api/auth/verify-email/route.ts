import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { User } from "@/models/User";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  const destination = new URL("/login", env.NEXT_PUBLIC_SITE_URL);
  if (!token || !env.MONGODB_URI) { destination.searchParams.set("error", "verification"); return NextResponse.redirect(destination); }
  await connectToDatabase();
  const user = await User.findOneAndUpdate({ verificationTokenHash: createHash("sha256").update(token).digest("hex"), verificationTokenExpiresAt: { $gt: new Date() } }, { $set: { emailVerifiedAt: new Date() }, $unset: { verificationTokenHash: 1, verificationTokenExpiresAt: 1 } });
  destination.searchParams.set(user ? "verified" : "error", user ? "true" : "verification");
  return NextResponse.redirect(destination);
}
