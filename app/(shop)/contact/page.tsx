import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ContactForm } from "@/components/shop/contact-form";
import { siteConfig } from "@/lib/content";

export const metadata: Metadata = {
  title: "تماس با ما",
  alternates: { canonical: "/contact" },
};

const card = "flex flex-col justify-between gap-6 rounded-sm border border-line bg-white p-6 lg:p-8";
const label = "text-xs text-body";
const value = "text-lg font-medium text-ink hover:underline";

export default function ContactPage() {
  const { contact, contactPage } = siteConfig;
  return (
    <>
      <PageHeader title={contactPage.title} eyebrow={contactPage.eyebrow} text={contactPage.text} />

      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-10 lg:px-8 lg:py-14">
        <div className="grid items-stretch gap-6 lg:grid-cols-3">
          <div className={card}>
            <h2 className="font-heading text-lg font-semibold">تلفن</h2>
            <div className="flex flex-col gap-4 border-t border-line pt-4">
              <div className="flex flex-col gap-1">
                <span className={label}>تلفن فروشگاه</span>
                <a href={contact.phoneHref} dir="ltr" className={`${value} text-right`}>{contact.phone}</a>
              </div>
              {contact.mobile && (
                <div className="flex flex-col gap-1">
                  <span className={label}>موبایل</span>
                  <a href={`tel:${contact.mobile.replace(/\D/g, "")}`} dir="ltr" className={`${value} text-right`}>
                    {contact.mobile}
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className={card}>
            <h2 className="font-heading text-lg font-semibold">ایمیل</h2>
            <div className="flex flex-col gap-4 border-t border-line pt-4">
              <div className="flex flex-col gap-1">
                <span className={label}>پشتیبانی و پیگیری سفارش</span>
                <a href={`mailto:${contact.email}`} dir="ltr" className={`${value} text-right`}>{contact.email}</a>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-sm bg-ink-soft p-6 text-[#f4f0ef] lg:p-8">
            <h2 className="font-heading text-lg font-semibold">ساعت پاسخ‌گویی</h2>
            <div className="flex flex-col gap-4 border-t border-outline pt-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-line">تلفن</span>
                <span className="font-medium">{contact.hoursPhone}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-line">ایمیل</span>
                <span className="font-medium">{contact.hoursEmail}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-6 rounded-sm border border-line bg-sand p-6 lg:col-span-5 lg:p-8">
            <h2 className="border-b border-line pb-4 font-heading text-xl font-semibold">نشانی فروشگاه</h2>
            <div className="flex flex-col gap-1">
              <span className={label}>نشانی</span>
              <p className="text-[15px] leading-8">{contact.address}</p>
            </div>
            <div className="flex flex-col gap-1">
              <span className={label}>ساعت کار</span>
              <p className="text-[15px] leading-8">{contact.hoursStore}</p>
            </div>
          </div>

          <div className="rounded-sm border border-line bg-white p-6 lg:col-span-7 lg:p-8">
            <ContactForm
              subjects={contactPage.subjects}
              sentTitle={contactPage.sentTitle}
              sentText={contactPage.sentText}
            />
          </div>
        </div>
      </div>
    </>
  );
}
