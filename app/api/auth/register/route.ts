import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { clientAddress, rateLimit } from "@/lib/rate-limit";
import { User } from "@/models/User";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(128).regex(/[A-Z]/, "Include an uppercase letter").regex(/[a-z]/, "Include a lowercase letter").regex(/[0-9]/, "Include a number"),
});

export async function POST(request: Request) {
  if (!rateLimit(`register:${clientAddress(request)}`, 5, 15 * 60_000).allowed) return NextResponse.json({ message: "Too many attempts. Try again later." }, { status: 429 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Please check the supplied account information.", issues: parsed.error.issues.map((issue) => issue.message) }, { status: 400 });
  if (!env.MONGODB_URI) return NextResponse.json({ message: "Account storage is not configured." }, { status: 503 });
  await connectToDatabase();
  const existing = await User.exists({ email: parsed.data.email });
  if (existing) return NextResponse.json({ message: "If the address can be registered, verification instructions will be sent." }, { status: 202 });
  const token = randomBytes(32).toString("hex");
  await User.create({ name: parsed.data.name, email: parsed.data.email, passwordHash: await bcrypt.hash(parsed.data.password, 12), verificationTokenHash: createHash("sha256").update(token).digest("hex"), verificationTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60_000) });
  const verificationUrl = `${env.NEXT_PUBLIC_SITE_URL}/api/auth/verify-email?token=${token}`;
  if (env.RESEND_API_KEY) {
    const resend = new Resend(env.RESEND_API_KEY);
    await resend.emails.send({ from: process.env.EMAIL_FROM ?? "Tri-State Compounds <onboarding@resend.dev>", to: parsed.data.email, subject: "Verify your Tri-State Compounds account", html: `<div style="font-family:Arial;background:#050505;color:#fff;padding:32px"><h1>Verify your email</h1><p>Confirm your account to securely access order history and saved addresses.</p><p><a style="display:inline-block;background:#c80000;color:#fff;padding:14px 20px;text-decoration:none;border-radius:6px" href="${verificationUrl}">Verify email</a></p><p style="color:#999">Research Use Only. Not for Human Consumption.</p></div>` });
  }
  return NextResponse.json({ message: "Check your email to verify your account.", ...(process.env.NODE_ENV !== "production" && !env.RESEND_API_KEY ? { verificationUrl } : {}) }, { status: 201 });
}

