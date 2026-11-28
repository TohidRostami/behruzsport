"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { createOrder } from "@/lib/orders/create-order";
import {
  failPendingOrder,
  markOrderPaid,
} from "@/lib/orders/lifecycle";
import { initiatePayment, isSimulatorEnabled } from "@/lib/payment";

export type CheckoutItem = {
  productId: string;
  variantId: string;
  quantity: number;
};

export type PlaceOrderResult =
  | { error: string }
  | { redirectUrl: string; orderId: string };

/**
 * Turns the cart into an unpaid order (prices, stock and discount are all
 * re-checked on the server — see lib/orders/create-order.ts) and starts the
 * payment. If the gateway can't be reached the order is cancelled right away
 * so its stock goes back on the shelf.
 */
export async function placeOrder(
  items: CheckoutItem[],
  address: unknown,
  shippingMethod: unknown,
  discountCode?: string | null,
): Promise<PlaceOrderResult> {
  const session = await getSession();
  if (!session) {
    return { error: "برای ثبت سفارش ابتدا وارد حساب کاربری شوید." };
  }

  const created = await createOrder({
    userId: session.user.id,
    items,
    address,
    shippingMethod,
    discountCode,
  });
  if (!created.ok) return { error: created.error };
  const { order } = created;

  const payment = await initiatePayment({
    id: order.id,
    orderNumber: order.orderNumber,
    total: order.total,
  });
  if (!payment.ok) {
    await failPendingOrder(order.id).catch(() => false);
    return { error: payment.error };
  }

  if (payment.gatewayRef) {
    await prisma.order.update({
      where: { id: order.id },
      data: { gatewayRef: payment.gatewayRef },
    });
  }
  return { redirectUrl: payment.redirectUrl, orderId: order.id };
}

export type SimulatedPaymentResult =
  | { error: string }
  | { redirectUrl: string };

/**
 * Stands in for the bank while no gateway is configured, so the whole
 * order → pay → result flow can be tried. It is refused outright whenever
 * the simulator is disabled (a real merchant id is set, or production
 * without ALLOW_PAYMENT_SIMULATOR), and only the order's own customer may
 * use it.
 */
export async function completeSimulatedPayment(
  orderId: string,
  outcome: "success" | "fail",
): Promise<SimulatedPaymentResult> {
  if (!isSimulatorEnabled()) {
    return { error: "پرداخت آزمایشی غیرفعال است." };
  }
  const session = await getSession();
  if (!session) return { error: "ابتدا وارد حساب کاربری شوید." };

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: session.user.id },
    select: { id: true },
  });
  if (!order) return { error: "سفارش پیدا نشد." };

  if (outcome === "success") {
    const r = await markOrderPaid(order.id, `SIM-${Date.now()}`);
    if (r === "missing") return { error: "سفارش پیدا نشد." };
    return {
      redirectUrl: `/checkout/result?order=${order.id}&status=success`,
    };
  }

  await failPendingOrder(order.id);
  return { redirectUrl: `/checkout/result?order=${order.id}&status=failed` };
}
