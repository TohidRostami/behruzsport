import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyGatewayPayment } from "@/lib/payment";
import { failPendingOrder, markOrderPaid } from "@/lib/orders/lifecycle";

export const dynamic = "force-dynamic";

/**
 * The gateway sends the customer back here (ZarinPal: ?Authority=…&Status=OK|NOK).
 * The order is found by the authority we stored when the payment started —
 * never by anything else in the URL — and the payment is confirmed
 * server-to-server before the order is marked paid.
 *
 * Set this exact URL as the callback in the gateway: {SITE_URL}/api/payment/callback
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const authority = q.get("Authority") ?? q.get("authority");
  const gatewayStatus = (q.get("Status") ?? q.get("status") ?? "").toUpperCase();
  const go = (path: string) => NextResponse.redirect(new URL(path, request.url));

  if (!authority) return go("/checkout/result?status=failed");

  const order = await prisma.order.findFirst({
    where: { gatewayRef: authority },
    select: { id: true, total: true, status: true },
  });
  if (!order) return go("/checkout/result?status=failed");

  const result = (id: string, status: string) =>
    go(`/checkout/result?order=${id}&status=${status}`);

  // Already confirmed earlier (the customer refreshed the callback URL).
  if (order.status !== "PENDING_PAYMENT" && order.status !== "CANCELLED") {
    return result(order.id, "success");
  }

  if (gatewayStatus && gatewayStatus !== "OK") {
    await failPendingOrder(order.id);
    return result(order.id, "failed");
  }

  const verified = await verifyGatewayPayment({
    authority,
    amountToman: order.total,
  });

  if (verified.status === "success") {
    await markOrderPaid(order.id, verified.refId);
    return result(order.id, "success");
  }
  if (verified.status === "failed") {
    await failPendingOrder(order.id);
    return result(order.id, "failed");
  }
  // The gateway couldn't be reached: leave the order pending (the stock stays
  // reserved) and let the customer retry the callback.
  return result(order.id, "pending");
}
