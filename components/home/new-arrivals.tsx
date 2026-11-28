import Link from "next/link";
import { ProductCard } from "@/components/shared/product-card";
import type { SiteConfig } from "@/lib/content";
import { fillTemplate } from "@/lib/content";
import { toPersianDigits } from "@/lib/format";
import type { ProductDTO } from "@/lib/types";

export function NewArrivals({
  content,
  products,
  total,
}: {
  content: SiteConfig["home"]["newArrivals"];
  products: ProductDTO[];
  total: number;
}) {
  return (
    <section className="border-y border-line bg-sand py-12 lg:py-16">
      <div className="mx-auto w-full max-w-[1280px] px-4 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-body">{content.eyebrow}</span>
            <h2 className="font-heading text-2xl font-semibold lg:text-[30px]">
              {content.title}
            </h2>
          </div>
          <Link
            href="/products?sort=newest"
            className="border-b border-ink pb-0.5 text-sm font-medium transition-colors duration-[120ms] hover:text-body"
          >
            {fillTemplate(content.linkLabel, { count: toPersianDigits(total) })}
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
            {products.slice(0, 4).map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 2} />
            ))}
          </div>
        ) : (
          <p className="rounded-sm border border-dashed border-line bg-white px-6 py-12 text-center text-sm text-body">
            {content.emptyText}
          </p>
        )}
      </div>
    </section>
  );
}
