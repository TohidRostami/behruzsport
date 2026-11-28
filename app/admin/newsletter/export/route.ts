import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

/** CSV of every subscriber. Admin only. */
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as unknown as { role?: string } | undefined)?.role;
  if (role !== "ADMIN") return new NextResponse("Forbidden", { status: 403 });

  const rows = await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "asc" } });
  // A leading = + - @ would make a spreadsheet run the cell as a formula.
  const safe = (v: string) => (/^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""');
  const csv = "﻿contact,created_at\n" + rows.map((r) => `"${safe(r.contact)}",${r.createdAt.toISOString()}`).join("\n");
  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="newsletter-subscribers.csv"',
    },
  });
}
