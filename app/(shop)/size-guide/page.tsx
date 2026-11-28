import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { SizeGuideTable } from "@/components/shop/size-guide-table";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "راهنمای سایز",
  alternates: { canonical: "/size-guide" },
};
export const dynamic = "force-dynamic";

export default async function SizeGuidePage() {
  const sizes = await prisma.size.findMany({
    orderBy: { sortOrder: "asc" },
    select: { name: true, description: true },
  });

  return (
    <>
      <PageHeader
        title="راهنمای سایز"
        eyebrow="پشتیبانی مشتریان"
        text="اندازه‌ها بر حسب سانتی‌متر است. برای انتخاب دقیق‌تر، اندازه‌ی بدن خود را با جدول مقایسه کنید."
      />
      <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-8 px-4 py-10 lg:py-14">
        {sizes.length > 0 ? (
          <SizeGuideTable sizes={sizes} />
        ) : (
          <p className="text-sm text-body">جدول سایز به‌زودی اضافه می‌شود.</p>
        )}
        <div className="grid gap-4 border-t border-line pt-8 text-sm leading-8 text-body sm:grid-cols-2">
          <p>
            <b className="text-ink">دور سینه:</b> متر را از پهن‌ترین قسمت سینه و زیر بغل بگذرانید و محکم نکشید.
          </p>
          <p>
            <b className="text-ink">دور کمر:</b> از باریک‌ترین قسمت کمر، حدود بالای ناف، اندازه بگیرید.
          </p>
        </div>
        <p className="text-sm text-body">
          هنوز مطمئن نیستید؟{" "}
          <Link href="/contact" className="border-b border-ink text-ink">
            از ما بپرسید
          </Link>
          .
        </p>
      </div>
    </>
  );
}
