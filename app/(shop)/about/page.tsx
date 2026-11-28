import type { Metadata } from "next";
import Link from "next/link";
import { ProductPlaceholder } from "@/components/shared/product-placeholder";
import { siteConfig } from "@/lib/content";

export const metadata: Metadata = {
  title: "درباره‌ی ما",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const a = siteConfig.about;
  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="mx-auto grid w-full max-w-[1280px] items-center gap-8 px-4 py-10 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-14">
          <div className="flex flex-col items-start gap-5 lg:col-span-5">
            <span className="text-xs text-body">{a.eyebrow}</span>
            <h1 className="text-balance font-heading text-[32px] font-semibold leading-[1.45] lg:text-[46px]">{a.title}</h1>
            <p className="max-w-prose text-pretty text-base leading-8 text-body">{a.text}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href={a.ctaPrimary.href} className="rounded-sm bg-ink px-6 py-3 text-sm font-medium text-white transition-colors duration-[120ms] hover:bg-ink-soft">
                {a.ctaPrimary.label}
              </Link>
              <Link href={a.ctaSecondary.href} className="rounded-sm border border-ink bg-white px-6 py-3 text-sm font-medium transition-colors duration-[120ms] hover:bg-sand-2">
                {a.ctaSecondary.label}
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-sm border border-line bg-sand-2" role="img" aria-label={a.imageAlt}>
              <ProductPlaceholder categorySlug="hoodie" className="[&_svg]:h-2/5 [&_svg]:w-2/5" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ink-soft py-12 text-[#f4f0ef] lg:py-16">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-10 px-4 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-outline pb-8 lg:flex-row lg:items-end">
            <div className="flex flex-col gap-2">
              <span className="text-xs text-line">{a.standards.eyebrow}</span>
              <h2 className="text-balance font-heading text-2xl font-semibold lg:text-[32px]">{a.standards.title}</h2>
            </div>
            <p className="max-w-md text-pretty text-sm leading-8 text-line">{a.standards.text}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {a.standards.items.map((s) => (
              <div key={s.label} className="flex flex-col gap-1 rounded-sm border border-outline p-6">
                <span className="font-heading text-[32px] font-semibold">{s.value}</span>
                <span className="text-xs text-line">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1280px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-sm border border-line bg-sand" role="img" aria-label={a.imageAlt}>
              <ProductPlaceholder categorySlug="leggings" className="[&_svg]:h-1/3 [&_svg]:w-1/3" />
            </div>
          </div>
          <div className="flex flex-col gap-6 lg:col-span-6">
            <span className="text-xs text-body">{a.values.eyebrow}</span>
            <h2 className="text-balance font-heading text-2xl font-semibold lg:text-[32px]">{a.values.title}</h2>
            <p className="max-w-prose text-pretty text-base leading-8 text-body">{a.values.text}</p>
            <div className="grid gap-5 border-t border-line pt-6 sm:grid-cols-2">
              {a.values.items.map((v) => (
                <div key={v.title} className="flex flex-col gap-1">
                  <span className="font-medium">{v.title}</span>
                  <span className="text-sm leading-7 text-body">{v.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
