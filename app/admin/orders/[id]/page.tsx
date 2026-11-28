import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

import { OrderInvoice } from "@/components/admin/order-invoice";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { PrintInvoiceButton } from "@/components/admin/print-invoice-button";
import { getOrderForAdmin, SALE_STATUSES } from "@/lib/queries/admin-orders";
import { orderProfit } from "@/lib/profit";
import { formatToman, toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "فاکتور سفارش | پنل مدیریت" };

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderForAdmin(id);
  if (!order) notFound();

  const isSale = (SALE_STATUSES as readonly string[]).includes(order.status);
  const profit = orderProfit(order);

  return (
    <div className="flex flex-col gap-6">
      {/* The toolbar belongs to the screen only — the printed sheet is just the invoice below. */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-col gap-1">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowRight className="size-4" />
            بازگشت به سفارش‌ها
          </Link>
          <h1 className="text-2xl font-bold">
            فاکتور سفارش <span className="font-nums">{order.orderNumber}</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            وضعیت سفارش
            <OrderStatusSelect
              orderId={order.id}
              currentStatus={order.status}
            />
          </label>
          <PrintInvoiceButton orderNumber={order.orderNumber} />
        </div>
      </div>

      {/* Purchase prices are internal: this card is screen-only and never part of the printed invoice. */}
      <section className="flex flex-col gap-4 rounded-lg border border-border p-4 print:hidden">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-bold">سود این سفارش</h2>
          {!isSale && (
            <p className="text-sm text-muted-foreground">
              این سفارش فروش حساب نمی‌شود (پرداخت‌نشده، لغو یا مرجوع شده) و در گزارش «سود فروش» نیست.
            </p>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2 text-start font-normal">کالا</th>
                <th className="py-2 text-center font-normal">تعداد</th>
                <th className="py-2 text-center font-normal">قیمت فروش (هر عدد)</th>
                <th className="py-2 text-center font-normal">قیمت خرید (هر عدد)</th>
                <th className="py-2 text-center font-normal">سود</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => {
                const line = (item.price - item.costPrice) * item.quantity;
                return (
                  <tr key={item.id} className="border-b border-border last:border-0">
                    <td className="py-2">
                      {item.name}
                      {(item.color || item.size) && (
                        <span className="text-muted-foreground">
                          {" "}
                          · {[item.color, item.size].filter(Boolean).join(" / ")}
                        </span>
                      )}
                    </td>
                    <td className="py-2 text-center">{toPersianDigits(item.quantity)}</td>
                    <td className="py-2 text-center">{formatToman(item.price)}</td>
                    <td className="py-2 text-center">
                      {item.costPrice > 0 ? formatToman(item.costPrice) : <span className="text-sale">ثبت نشده</span>}
                    </td>
                    <td className={"py-2 text-center " + (line < 0 ? "text-sale" : "")}>{formatToman(line)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-muted-foreground">پرداخت‌شده توسط مشتری</dt>
            <dd className="mt-1 font-semibold">{formatToman(profit.revenue)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">تخفیف کد</dt>
            <dd className="mt-1 font-semibold">{formatToman(order.discountAmount)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">قیمت خرید کالاها</dt>
            <dd className="mt-1 font-semibold">{formatToman(profit.cost)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">سود سفارش</dt>
            <dd className={"mt-1 font-bold " + (profit.profit < 0 ? "text-sale" : "text-success")}>
              {formatToman(profit.profit)}
            </dd>
          </div>
        </dl>
      </section>

      <OrderInvoice order={order} />

      <p className="text-xs text-muted-foreground print:hidden">
        فاکتور روی یک برگ A3 (عمودی) چاپ می‌شود. در پنجره‌ی چاپ مرورگر، اندازه‌ی
        کاغذ را A3 و حاشیه‌ها را «هیچ» بگذارید و گزینه‌ی «Background graphics»
        را فعال کنید.
      </p>
    </div>
  );
}
