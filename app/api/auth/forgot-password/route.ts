import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { clientAddress, rateLimit } from "@/lib/rate-limit";
import { User } from "@/models/User";

const schema = z.object({ email: z.email().max(254).transform((value) => value.toLowerCase()) });
const generic = "If an active account exists, password reset instructions will be sent.";

export async function POST(request: Request) {
  if (!rateLimit(`forgot:${clientAddress(request)}`, 5, 30 * 60_000).allowed) return NextResponse.json({ message: generic });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !env.MONGODB_URI) return NextResponse.json({ message: generic });
  await connectToDatabase();
  const token = randomBytes(32).toString("hex");
  const user = await User.findOneAndUpdate({ email: parsed.data.email, disabledAt: null }, { $set: { resetTokenHash: createHash("sha256").update(token).digest("hex"), resetTokenExpiresAt: new Date(Date.now() + 60 * 60_000) } });
  const resetUrl = `${env.NEXT_PUBLIC_SITE_URL}/reset-password?token=${token}`;
  if (user && env.RESEND_API_KEY) {
    const resend = new Resend(env.RESEND_API_KEY);
    await resend.emails.send({ from: process.env.EMAIL_FROM ?? "Tri-State Compounds <onboarding@resend.dev>", to: parsed.data.email, subject: "Reset your Tri-State Compounds password", html: `<div style="font-family:Arial;background:#050505;color:#fff;padding:32px"><h1>Password reset</h1><p>This link expires in one hour.</p><a style="display:inline-block;background:#c80000;color:white;padding:14px 20px;text-decoration:none;border-radius:6px" href="${resetUrl}">Reset password</a></div>` });
  }
  return NextResponse.json({ message: generic, ...(user && process.env.NODE_ENV !== "production" && !env.RESEND_API_KEY ? { resetUrl } : {}) });
}

