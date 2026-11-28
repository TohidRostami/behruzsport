import { NextRequest, NextResponse } from "next/server";
import { expireStaleOrders } from "@/lib/orders/lifecycle";

export const dynamic = "force-dynamic";

/**
 * Cancels unpaid orders that outlived their reservation window and puts their
 * stock back on the shelf. Vercel Cron calls this (see vercel.json) with
 * `Authorization: Bearer $CRON_SECRET`; without CRON_SECRET it refuses to run.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  let total = 0;
  // Work in batches so a backlog is cleared in one run.
  for (let i = 0; i < 10; i++) {
    const n = await expireStaleOrders(new Date(), 50);
    total += n;
    if (n < 50) break;
  }
  return NextResponse.json({ expired: total });
}
