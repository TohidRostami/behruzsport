import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, Check, Clock } from "lucide-react";
import { ClearCart } from "@/components/shop/clear-cart";
import { formatToman, toPersianDigits } from "@/lib/format";
import { getOrderForCustomer } from "@/lib/queries/orders";
import { getSession } from "@/lib/session";
import { siteConfig } from "@/lib/content";

export const metadata: Metadata = { title: "نتیجه‌ی پرداخت", robots: { index: false } };
export const dynamic = "force-dynamic";

type SP = Promise<{ order?: string; status?: string }>;

export default async function CheckoutResultPage({ searchParams }: { searchParams: SP }) {
  const { order: orderId, status: statusParam } = await searchParams;

  // The URL only says where the customer came from; what really happened is
  // whatever the order says. Someone typing ?status=success gets nothing.
  const session = await getSession();
  const order =
    orderId && session ? await getOrderForCustomer(orderId, session.user.id) : null;

  const paid =
    order != null &&
    ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"].includes(order.status);
  const pending = order?.status === "PENDING_PAYMENT" || (statusParam === "pending" && order != null);

  const view = paid ? "success" : pending ? "pending" : "failed";
  const Icon = view === "success" ? Check : view === "pending" ? Clock : AlertCircle;
  const title =
    view === "success"
      ? "پرداخت با موفقیت انجام شد"
      : view === "pending"
        ? "پرداخت در حال بررسی است"
        : "پرداخت انجام نشد";
  const text =
    view === "success"
      ? "سفارش شما ثبت شد و به‌زودی آماده‌ی ارسال می‌شود."
      : view === "pending"
        ? "نتیجه‌ی پرداخت هنوز از بانک تأیید نشده است. اگر مبلغی از حساب شما کسر شده، کمی بعد وضعیت سفارش را در حساب کاربری بررسی کنید."
        : `پرداخت کامل نشد و مبلغی از شما کسر نشده است. سبد خرید شما حفظ شده؛ می‌توانید دوباره تلاش کنید. اگر مبلغی کسر شده، ظرف ۷۲ ساعت به حساب شما برمی‌گردد یا با ${siteConfig.contact.phone} تماس بگیرید.`;

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col items-center gap-5 px-4 py-16 text-center">
      {view === "success" && <ClearCart />}
      <span
        className={`flex size-14 items-center justify-center rounded-sm ${view === "failed" ? "bg-sale-bg text-sale" : "bg-ink text-white"}`}
      >
        <Icon className="size-6" strokeWidth={1.5} />
      </span>
      <h1 className="font-heading text-2xl font-semibold">{title}</h1>
      <p className="max-w-md text-sm leading-8 text-body">{text}</p>

      {order && (
        <dl className="grid w-full gap-3 rounded-sm border border-line bg-white p-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-body">شماره سفارش</dt>
            <dd className="font-nums font-medium">{toPersianDigits(order.orderNumber)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-body">مبلغ</dt>
            <dd className="font-medium">{formatToman(order.total)}</dd>
          </div>
          {paid && order.paymentRefId && (
            <div className="flex justify-between">
              <dt className="text-body">کد رهگیری پرداخت</dt>
              <dd className="font-nums">{toPersianDigits(order.paymentRefId)}</dd>
            </div>
          )}
        </dl>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {view === "pending" && order && (
          <Link
            href={`/checkout/result?order=${order.id}&status=pending`}
            className="rounded-sm bg-ink px-6 py-3 text-sm font-medium text-white transition-colors duration-[120ms] hover:bg-ink-soft"
          >
            بررسی مجدد
          </Link>
        )}
        {view === "failed" ? (
          <Link href="/cart" className="rounded-sm bg-ink px-6 py-3 text-sm font-medium text-white transition-colors duration-[120ms] hover:bg-ink-soft">
            بازگشت به سبد خرید
          </Link>
        ) : (
          <Link
            href={order ? `/account/orders/${order.id}` : "/account/orders"}
            className="rounded-sm bg-ink px-6 py-3 text-sm font-medium text-white transition-colors duration-[120ms] hover:bg-ink-soft"
          >
            مشاهده‌ی سفارش
          </Link>
        )}
        <Link href="/products" className="rounded-sm border border-ink bg-white px-6 py-3 text-sm font-medium transition-colors duration-[120ms] hover:bg-sand-2">
          ادامه‌ی خرید
        </Link>
      </div>
    </div>
  );
}
