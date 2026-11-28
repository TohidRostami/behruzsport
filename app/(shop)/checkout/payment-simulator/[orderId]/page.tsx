import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PaymentSimulator } from "@/components/shop/payment-simulator";
import { prisma } from "@/lib/db";
import { formatToman, toPersianDigits } from "@/lib/format";
import { isSimulatorEnabled } from "@/lib/payment";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "پرداخت آزمایشی", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PaymentSimulatorPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  // The fake bank page must never exist on a live store.
  if (!isSimulatorEnabled()) notFound();

  const session = await requireUser(`/checkout/payment-simulator/${orderId}`);
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: session.user.id },
    select: { id: true, orderNumber: true, total: true, status: true },
  });
  if (!order) notFound();
  if (order.status !== "PENDING_PAYMENT") {
    redirect(`/checkout/result?order=${order.id}&status=${order.status === "CANCELLED" ? "failed" : "success"}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col gap-6 px-4 py-16">
      <div className="rounded-sm border border-line bg-white p-6">
        <span className="rounded-sm bg-sand-3 px-2 py-1 text-[11px] text-body">محیط آزمایشی</span>
        <h1 className="mt-4 font-heading text-xl font-semibold">درگاه پرداخت آزمایشی</h1>
        <p className="mt-2 text-sm leading-7 text-body">
          این صفحه جای درگاه بانکی را می‌گیرد تا مراحل خرید آزمایش شود. هیچ مبلغی پرداخت نمی‌شود.
        </p>
        <dl className="my-6 grid gap-3 border-y border-line py-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-body">شماره سفارش</dt>
            <dd className="font-nums">{toPersianDigits(order.orderNumber)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-body">مبلغ</dt>
            <dd className="font-medium">{formatToman(order.total)}</dd>
          </div>
        </dl>
        <PaymentSimulator orderId={order.id} />
      </div>
    </div>
  );
}
