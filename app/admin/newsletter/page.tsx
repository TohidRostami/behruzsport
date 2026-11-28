import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatTehranJalaliDateTime } from "@/lib/iran-time";
import { toPersianDigits } from "@/lib/format";
import { requireAdmin } from "@/lib/require-admin";

export const metadata: Metadata = { title: "خبرنامه | پنل مدیریت" };
export const dynamic = "force-dynamic";

export default async function AdminNewsletterPage() {
  await requireAdmin();
  const [rows, total] = await Promise.all([
    prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, take: 300 }),
    prisma.newsletterSubscriber.count(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">اعضای خبرنامه</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {toPersianDigits(total)} عضو{total > 300 ? " · نمایش ۳۰۰ عضو آخر" : ""}
          </p>
        </div>
        {total > 0 && (
          <a
            href="/admin/newsletter/export"
            className="rounded-sm border border-border px-4 py-2 text-sm transition-colors hover:bg-secondary"
          >
            دانلود فایل CSV
          </a>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-border px-6 py-16 text-center text-sm text-muted-foreground">
          هنوز کسی در خبرنامه عضو نشده است.
        </p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/50 text-right">
                <th className="p-3 font-medium">ایمیل یا موبایل</th>
                <th className="p-3 font-medium">تاریخ عضویت</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-border last:border-0">
                  <td className="p-3" dir="ltr" style={{ textAlign: "right" }}>{r.contact}</td>
                  <td className="p-3 text-muted-foreground">{formatTehranJalaliDateTime(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
