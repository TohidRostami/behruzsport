import Link from "next/link";
import { HeroSlider } from "@/components/home/hero-slider";
import { ProductPlaceholder } from "@/components/shared/product-placeholder";
import type { SiteConfig } from "@/lib/content";
import { ArrowLeft } from "lucide-react";

/** Editorial hero: copy on the start side (5/12), the admin-managed photo(s) on the other (7/12). */
export function HeroSection({
  hero,
  images,
}: {
  hero: SiteConfig["home"]["hero"];
  images: { id: string; url: string }[];
}) {
  return (
    <section className="border-b border-line bg-white">
      <div className="mx-auto grid w-full max-w-[1280px] items-center gap-4 sm:px-4 sm:py-8 md:grid-cols-12 lg:gap-8 lg:px-8">
        <div className="order-1 md:order-0 hero-rise flex flex-col items-start gap-5 px-4 pb-8 sm:py-8 md:col-span-4 lg:gap-6">
          <span className="text-xs font-medium text-body">{hero.eyebrow}</span>
          <h1 className="font-heading text-balance text-[32px] font-semibold leading-[1.45] tracking-[-0.8px] sm:text-[40px] lg:text-[50px]">
            {hero.headline}
          </h1>
          <p className="max-w-prose text-pretty text-sm leading-8 text-body">
            {hero.subheadline}
          </p>
          <div className="flex items-center gap-3 pt-2">
            <Link
              href={hero.ctaPrimary.href}
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-ink px-6 py-3 text-sm font-medium text-white transition-colors duration-[120ms] hover:bg-ink-soft"
            >
              {hero.ctaPrimary.label}
              <ArrowLeft />
            </Link>
          </div>
        </div>

        <div className="hero-rise order-0 md:order-1 md:col-span-8">
          <div
            className="relative aspect-[16/10] w-full overflow-hidden rounded-sm border border-line bg-sand-2"
            style={{ animationDelay: "0.3s" }}
          >
            {images.length > 0 ? (
              <HeroSlider images={images} alt={hero.imageAlt} />
            ) : (
              <ProductPlaceholder
                categorySlug="hoodie"
                className="[&_svg]:h-2/5 [&_svg]:w-2/5"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
