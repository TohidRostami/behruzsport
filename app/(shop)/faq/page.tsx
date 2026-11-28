import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { JsonLd } from "@/components/shared/json-ld";
import { siteConfig } from "@/lib/content";

export const metadata: Metadata = {
  title: "سؤالات متداول",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const { faq } = siteConfig;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <PageHeader
        title="سؤالات متداول"
        eyebrow="پشتیبانی مشتریان"
        text="پاسخ پرسش‌های رایج درباره‌ی سایز، ارسال، پرداخت و بازگشت کالا."
      />
      <div className="mx-auto w-full max-w-[860px] px-4 py-10 lg:py-14">
        <div className="divide-y divide-line border-y border-line">
          {faq.map((f) => (
            <details key={f.q} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden="true" className="text-xl leading-none text-body transition-transform duration-[220ms] group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="pb-5 text-[15px] leading-[2.1] text-body">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-sm text-body">
          پاسخ خود را پیدا نکردید؟{" "}
          <Link href="/contact" className="border-b border-ink text-ink">
            با ما تماس بگیرید
          </Link>
          .
        </p>
      </div>
    </>
  );
}
