import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { User } from "@/models/User";

const schema = z.object({ token: z.string().length(64), password: z.string().min(12).max(128).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/) });
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !env.MONGODB_URI) return NextResponse.json({ message: "This reset link is invalid or expired." }, { status: 400 });
  await connectToDatabase();
  const user = await User.findOneAndUpdate({ resetTokenHash: createHash("sha256").update(parsed.data.token).digest("hex"), resetTokenExpiresAt: { $gt: new Date() }, disabledAt: null }, { $set: { passwordHash: await bcrypt.hash(parsed.data.password, 12) }, $unset: { resetTokenHash: 1, resetTokenExpiresAt: 1 }, $inc: { sessionVersion: 1 } });
  if (!user) return NextResponse.json({ message: "This reset link is invalid or expired." }, { status: 400 });
  return NextResponse.json({ message: "Password updated. Sign in with your new password." });
}

