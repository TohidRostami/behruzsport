import type { Metadata } from "next";
import { MessageActions } from "@/components/admin/message-actions";
import { prisma } from "@/lib/db";
import { formatTehranJalaliDateTime } from "@/lib/iran-time";
import { toPersianDigits } from "@/lib/format";
import { requireAdmin } from "@/lib/require-admin";

export const metadata: Metadata = { title: "پیام‌ها | پنل مدیریت" };
export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  await requireAdmin();
  const [messages, unread] = await Promise.all([
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
    prisma.contactMessage.count({ where: { isRead: false } }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">پیام‌های تماس</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {toPersianDigits(unread)} پیام خوانده‌نشده · نمایش ۲۰۰ پیام آخر
        </p>
      </div>

      {messages.length === 0 ? (
        <p className="rounded-lg border border-border px-6 py-16 text-center text-sm text-muted-foreground">
          هنوز پیامی از فرم «تماس با ما» دریافت نشده است.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {messages.map((m) => (
            <li
              key={m.id}
              className={`flex flex-col gap-3 rounded-lg border p-5 ${m.isRead ? "border-border" : "border-foreground"}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <div className="flex flex-wrap items-center gap-3">
                  <b>{m.name}</b>
                  <a href={`tel:${m.phone}`} dir="ltr" className="text-muted-foreground hover:underline">
                    {toPersianDigits(m.phone)}
                  </a>
                  <span className="rounded-sm bg-secondary px-2 py-0.5 text-xs">{m.subject}</span>
                  {!m.isRead && <span className="rounded-sm bg-foreground px-2 py-0.5 text-xs text-background">جدید</span>}
                </div>
                <span className="text-xs text-muted-foreground">{formatTehranJalaliDateTime(m.createdAt)}</span>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-8">{m.message}</p>
              <MessageActions id={m.id} isRead={m.isRead} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
