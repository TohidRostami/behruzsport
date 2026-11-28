import Link from "next/link";

/** Title block for text pages: breadcrumb, optional eyebrow, heading and intro, closed by a hairline. */
export function PageHeader({
  title,
  eyebrow,
  text,
  crumbs = [],
}: {
  title: string;
  eyebrow?: string;
  text?: string;
  crumbs?: { label: string; href: string }[];
}) {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 pt-6 lg:px-8">
      <nav aria-label="مسیر" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-body">
        <Link href="/" className="hover:text-ink">خانه</Link>
        {crumbs.map((c) => (
          <span key={c.href} className="flex items-center gap-2">
            <span aria-hidden="true">/</span>
            <Link href={c.href} className="hover:text-ink">{c.label}</Link>
          </span>
        ))}
        <span aria-hidden="true">/</span>
        <span className="text-ink">{title}</span>
      </nav>
      <div className="flex flex-col gap-3 border-b border-line pb-8 lg:pb-10">
        {eyebrow && <span className="text-xs text-body">{eyebrow}</span>}
        <h1 className="text-balance font-heading text-[32px] font-semibold leading-[1.45] lg:text-[44px]">{title}</h1>
        {text && <p className="max-w-prose text-pretty text-base leading-8 text-body">{text}</p>}
      </div>
    </div>
  );
}
