import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductPlaceholder } from "@/components/shared/product-placeholder";
import { formatJalali } from "@/lib/date";
import { formatToman, toPersianDigits } from "@/lib/format";
import { ORDER_STATUS_LABELS, ORDER_STATUS_PILL } from "@/lib/order-status";
import { getOrderForCustomer } from "@/lib/queries/orders";
import { requireUser } from "@/lib/session";
import { SHIPPING_COLLECT_LABEL, shippingMethodLabel } from "@/lib/shipping-methods";

export const metadata: Metadata = { title: "جزئیات سفارش", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireUser(`/account/orders/${id}`);
  const order = await getOrderForCustomer(id, session.user.id);
  if (!order) notFound();

  const method = shippingMethodLabel(order.shippingMethod);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3 border-b border-line pb-6">
        <Link href="/account/orders" className="text-xs text-body hover:text-ink">
          ← سفارش‌های من
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-2xl font-semibold lg:text-[32px]">
            سفارش <span className="font-nums">{toPersianDigits(order.orderNumber)}</span>
          </h1>
          <span className={`rounded-sm px-3 py-1.5 text-xs ${ORDER_STATUS_PILL[order.status] ?? "bg-sand-3"}`}>
            {ORDER_STATUS_LABELS[order.status] ?? order.status}
          </span>
        </div>
        <p className="text-sm text-body">ثبت‌شده در {formatJalali(order.createdAt)}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="flex flex-col gap-3 lg:col-span-7">
          <h2 className="font-heading text-lg font-semibold">کالاها</h2>
          <ul className="divide-y divide-line rounded-sm border border-line bg-white">
            {order.items.map((i) => (
              <li key={i.id} className="flex gap-4 p-4">
                <div className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-sm border border-line bg-sand">
                  {i.image ? (
                    <Image src={i.image} alt={i.name} fill sizes="64px" className="object-cover" />
                  ) : (
                    <ProductPlaceholder />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  {i.productSlug ? (
                    <Link href={`/products/${i.productSlug}`} className="text-sm font-medium hover:underline">
                      {i.name}
                    </Link>
                  ) : (
                    <span className="text-sm font-medium">{i.name}</span>
                  )}
                  <span className="text-xs text-body">
                    {[i.color, i.size && `سایز ${toPersianDigits(i.size)}`].filter(Boolean).join(" · ")}
                  </span>
                  <span className="mt-auto text-xs text-body">
                    {toPersianDigits(i.quantity)} × {formatToman(i.price)}
                  </span>
                </div>
                <span className="self-end text-sm font-medium">{formatToman(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
        </section>

        <aside className="flex flex-col gap-6 lg:col-span-5">
          <section className="flex flex-col gap-3 rounded-sm border border-line bg-white p-5 text-sm">
            <h2 className="font-heading text-lg font-semibold">خلاصه‌ی پرداخت</h2>
            <div className="flex justify-between"><span className="text-body">جمع کالاها</span><span>{formatToman(order.subtotal)}</span></div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-sale">
                <span>تخفیف{order.discountCode ? ` (${order.discountCode})` : ""}</span>
                <span>−{formatToman(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between"><span className="text-body">هزینه‌ی ارسال</span><span>{SHIPPING_COLLECT_LABEL}</span></div>
            <div className="flex justify-between border-t border-line pt-3 font-medium">
              <span>مبلغ پرداختی</span><span>{formatToman(order.total)}</span>
            </div>
            {order.paymentRefId && (
              <div className="flex justify-between text-xs text-body">
                <span>کد رهگیری پرداخت</span><span className="font-nums">{toPersianDigits(order.paymentRefId)}</span>
              </div>
            )}
          </section>

          {order.address && (
            <section className="flex flex-col gap-2 rounded-sm border border-line bg-white p-5 text-sm leading-8">
              <h2 className="font-heading text-lg font-semibold">آدرس تحویل</h2>
              <b>{order.address.fullName}</b>
              <span className="text-body">
                {order.address.province}، {order.address.city}، {order.address.addressLine}
              </span>
              <span className="text-body">
                کد پستی {toPersianDigits(order.address.postalCode)} · <span className="font-nums">{toPersianDigits(order.address.phone)}</span>
              </span>
              {method && <span className="text-body">روش ارسال: {method}</span>}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
