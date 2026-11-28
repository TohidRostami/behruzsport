import type { SiteConfig } from "@/lib/content";

/** The dark band: one statement and two figures, in the inverse-surface colours of the design. */
export function ManifestoBanner({ content }: { content: SiteConfig["home"]["manifesto"] }) {
  return (
    <section className="bg-ink-soft py-12 text-[#f4f0ef] lg:py-16">
      <div className="mx-auto grid w-full max-w-[1280px] items-center gap-8 px-4 lg:grid-cols-12 lg:gap-8 lg:px-8">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <span className="text-xs text-line">{content.eyebrow}</span>
          <h2 className="font-heading text-balance text-[28px] font-semibold leading-[1.5] lg:text-[38px]">
            {content.title}
          </h2>
          <p className="max-w-prose text-pretty text-base leading-8 text-line">{content.text}</p>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:col-span-5">
          {content.stats.map((s) => (
            <div key={s.label} className="flex flex-col gap-1 rounded-sm border border-outline p-5 lg:p-6">
              <span className="font-heading text-2xl font-semibold lg:text-[28px]">{s.value}</span>
              <span className="text-xs text-line">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
