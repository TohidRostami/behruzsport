import type { Metadata } from "next";
import Link from "next/link";
import { OrderRow } from "@/components/account/order-row";
import { toPersianDigits } from "@/lib/format";
import { getOrderCounts, getOrdersForCustomer } from "@/lib/queries/orders";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "حساب کاربری", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await requireUser("/account");
  const [counts, recent] = await Promise.all([
    getOrderCounts(session.user.id),
    getOrdersForCustomer(session.user.id, 3),
  ]);
  const name = /^\+?[\d\s]+$/.test(session.user.name ?? "") ? "" : session.user.name;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 border-b border-line pb-6">
        <h1 className="font-heading text-2xl font-semibold lg:text-[32px]">
          {name ? `سلام، ${name}` : "حساب کاربری"}
        </h1>
        <p className="text-sm text-body">سفارش‌ها، آدرس‌ها و اطلاعات حساب خود را از اینجا مدیریت کنید.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1 rounded-sm border border-line bg-white p-5">
          <span className="text-xs text-body">سفارش‌های در جریان</span>
          <span className="font-heading text-[28px] font-semibold">{toPersianDigits(counts.active)}</span>
        </div>
        <div className="flex flex-col gap-1 rounded-sm border border-line bg-white p-5">
          <span className="text-xs text-body">سفارش‌های تحویل‌شده</span>
          <span className="font-heading text-[28px] font-semibold">{toPersianDigits(counts.delivered)}</span>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold">آخرین سفارش‌ها</h2>
          <Link href="/account/orders" className="border-b border-ink pb-0.5 text-sm">
            همه‌ی سفارش‌ها
          </Link>
        </div>
        {recent.length > 0 ? (
          <div className="flex flex-col gap-3">
            {recent.map((o) => (
              <OrderRow key={o.id} order={o} />
            ))}
          </div>
        ) : (
          <p className="rounded-sm border border-dashed border-line bg-white px-6 py-10 text-center text-sm text-body">
            هنوز سفارشی ثبت نکرده‌اید.{" "}
            <Link href="/products" className="border-b border-ink text-ink">
              مشاهده‌ی محصولات
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}
