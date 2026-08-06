import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { env } from "@/lib/env";

export async function GET() {
  return NextResponse.json({ status: "ok", timestamp: new Date().toISOString(), database: env.MONGODB_URI ? (mongoose.connection.readyState === 1 ? "connected" : "configured") : "not-configured" });
}

