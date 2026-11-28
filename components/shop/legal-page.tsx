import { PageHeader } from "@/components/shared/page-header";
import type { TextSection } from "@/lib/content";

/** A text page (policies) built from config sections; each section id is an anchor (#shipping, #returns…). */
export function LegalPage({
  title,
  sections,
}: {
  title: string;
  sections: TextSection[];
}) {
  return (
    <>
      <PageHeader title={title} />
      <div className="mx-auto grid w-full max-w-[1280px] gap-10 px-4 py-10 lg:grid-cols-12 lg:px-8 lg:py-14">
        {sections.length > 1 && (
          <nav aria-label="فهرست" className="hidden lg:col-span-3 lg:block">
            <ul className="sticky top-24 flex flex-col gap-2 border-s border-line ps-4 text-[13px]">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-body transition-colors duration-[120ms] hover:text-ink">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="flex max-w-[760px] flex-col gap-10 lg:col-span-9">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="mb-4 font-heading text-xl font-semibold">{s.title}</h2>
              <div className="flex flex-col gap-3">
                {s.paragraphs.map((p) => (
                  <p key={p} className="text-[15px] leading-[2.2] text-body [text-wrap:pretty]">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
