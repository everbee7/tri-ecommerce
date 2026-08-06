import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { releaseReservation } from "@/lib/orders";
import { InventoryReservation } from "@/models/InventoryReservation";

export async function POST(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!env.MONGODB_URI) return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  await connectToDatabase();
  const expired = await InventoryReservation.find({ status: "active", expiresAt: { $lte: new Date() } }).select("orderId").limit(100).lean();
  let released = 0;
  for (const reservation of expired) if (await releaseReservation(String(reservation.orderId))) released += 1;
  return NextResponse.json({ released });
}

