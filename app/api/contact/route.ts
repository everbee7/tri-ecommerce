import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { clientAddress, rateLimit } from "@/lib/rate-limit";
import { ContactSubmission } from "@/models/ContactSubmission";

const schema = z.object({ name: z.string().trim().min(2).max(80), email: z.email().max(254), phone: z.string().trim().max(30).optional(), subject: z.string().trim().min(3).max(120), message: z.string().trim().min(20).max(5000), website: z.string().max(0).optional() });
export async function POST(request: Request) {
  const address = clientAddress(request);
  if (!rateLimit(`contact:${address}`, 4, 15 * 60_000).allowed) return NextResponse.json({ message: "Please wait before sending another message." }, { status: 429 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Please complete all required fields." }, { status: 400 });
  if (!env.MONGODB_URI) return NextResponse.json({ message: "Contact storage is not configured." }, { status: 503 });
  await connectToDatabase();
  await ContactSubmission.create({ ...parsed.data, ipHash: createHash("sha256").update(`${address}:${process.env.AUTH_SECRET ?? "local"}`).digest("hex") });
  if (env.RESEND_API_KEY) {
    const resend = new Resend(env.RESEND_API_KEY);
    const from = process.env.EMAIL_FROM ?? "Tri-State Compounds <onboarding@resend.dev>";
    await Promise.allSettled([
      resend.emails.send({ from, to: parsed.data.email, subject: "We received your message", html: `<div style="font-family:Arial"><h1>Thanks for contacting Tri-State Compounds</h1><p>Our team has received your message regarding ${parsed.data.subject}.</p><p>Research Use Only.</p></div>` }),
      process.env.ADMIN_EMAIL ? resend.emails.send({ from, to: process.env.ADMIN_EMAIL, subject: `New contact: ${parsed.data.subject}`, text: `${parsed.data.name} (${parsed.data.email})\n\n${parsed.data.message}` }) : Promise.resolve(),
    ]);
  }
  return NextResponse.json({ message: "Your message has been received." }, { status: 201 });
}

