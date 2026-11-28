import type { Metadata } from "next";
import Link from "next/link";
import { OrderRow } from "@/components/account/order-row";
import { getOrdersForCustomer } from "@/lib/queries/orders";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "سفارش‌های من", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await requireUser("/account/orders");
  const orders = await getOrdersForCustomer(session.user.id);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="border-b border-line pb-6 font-heading text-2xl font-semibold lg:text-[32px]">سفارش‌های من</h1>
      {orders.length > 0 ? (
        <div className="flex flex-col gap-3">
          {orders.map((o) => (
            <OrderRow key={o.id} order={o} />
          ))}
        </div>
      ) : (
        <p className="rounded-sm border border-dashed border-line bg-white px-6 py-12 text-center text-sm text-body">
          هنوز سفارشی ثبت نکرده‌اید.{" "}
          <Link href="/products" className="border-b border-ink text-ink">
            شروع خرید
          </Link>
        </p>
      )}
    </div>
  );
}
