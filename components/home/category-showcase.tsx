// components/home/category-showcase.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { ProductPlaceholder } from "@/components/shared/product-placeholder";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type { SiteConfig } from "@/lib/content";
import { toPersianDigits } from "@/lib/format";
import type { CategoryDTO } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_SLIDES = 12;

/** True once the element has scrolled into view (and stays true). Reduced-motion users still get it, but the global rule makes the transition instant. */
function useRevealed<T extends Element>() {
  const ref = useRef<T>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, revealed] as const;
}

// Soft ease-out used for every reveal in this section.
const reveal =
  "transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)]";
const hidden = "translate-y-8 scale-[0.97] opacity-0";

// The shadcn arrows are absolutely positioned round buttons; here they sit in
// the section header and follow the square STRATA style instead.
const arrowClass =
  "static size-9 translate-y-0 rounded-sm border-line bg-white text-ink transition-colors duration-[120ms] hover:border-ink hover:bg-ink hover:text-white disabled:opacity-40";

/**
 * "Shop by discipline": the store's categories as large image cards in a
 * swipeable slider (Embla, via components/ui/carousel). A slide is ~82% wide
 * on phones so the next card peeks out, two per view from `sm` up. The arrow
 * buttons are for desktop and only appear when there is more than a pair.
 * When the section scrolls into view the header and cards rise in one by one.
 */
export function CategoryShowcase({
  content,
  categories,
  counts,
}: {
  content: SiteConfig["home"]["categories"];
  categories: CategoryDTO[];
  counts: Record<string, number>;
}) {
  const [sectionRef, revealed] = useRevealed<HTMLElement>();
  const shown = categories.slice(0, MAX_SLIDES);
  if (shown.length === 0) return null;

  const needsArrows = shown.length > 2;

  return (
    <section
      ref={sectionRef}
      className="mx-auto w-full max-w-[1280px] px-4 py-12 lg:px-8 lg:py-16"
    >
      <Carousel
        aria-label={content.title}
        opts={{ align: "start", containScroll: "trimSnaps" }}
      >
        <div
          className={cn(
            "mb-6 flex items-center justify-between gap-4 border-b border-line pb-4",
            reveal,
            revealed ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
          )}
        >
          <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
            <h2 className="font-heading text-xl font-semibold">
              {content.title}
            </h2>
            {/* <span className="text-xs text-body">{content.eyebrow}</span> */}
          </div>
          {needsArrows && (
            <div className="hidden shrink-0 items-center gap-2 sm:flex">
              <CarouselPrevious className={arrowClass} />
              <CarouselNext className={arrowClass} />
            </div>
          )}
        </div>

        <CarouselContent className="-ms-4 lg:-ms-6">
          {shown.map((c, i) => (
            <CarouselItem
              key={c.id}
              className="basis-[52%] ps-4 sm:basis-1/4 lg:ps-6"
            >
              {/* The wrapper carries the entrance so the card keeps its own hover transitions. */}
              <div
                className={cn(
                  reveal,
                  revealed ? "translate-y-0 scale-100 opacity-100" : hidden,
                )}
                // Cards come in one after another; slides beyond the first screen don't wait.
                style={{
                  transitionDelay: revealed
                    ? `${120 + Math.min(i, 3) * 110}ms`
                    : "0ms",
                }}
              >
                <Link
                  href={`/products/category/${c.slug}`}
                  draggable={false}
                  className="group block select-none overflow-hidden rounded-sm border border-line bg-sand transition-colors duration-[120ms] hover:border-ink"
                >
                  <div className="relative aspect-3/4 w-full overflow-hidden bg-sand-2">
                    {c.image ? (
                      <Image
                        src={c.image}
                        alt={c.title}
                        fill
                        draggable={false}
                        sizes="(min-width: 1280px) 304px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 62vw"
                        className="object-contain transition-transform duration-[220ms] ease-out group-hover:scale-105"
                      />
                    ) : (
                      <ProductPlaceholder categorySlug={c.slug || c.title} />
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 sm:gap-3 p-3 sm:p-4">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-xs text-body">
                        {toPersianDigits(counts[c.id] ?? 0)}{" "}
                        {content.countLabel}
                      </span>
                      <h3 className="truncate font-heading text-xs sm:text-base font-semibold">
                        {c.title}
                      </h3>
                    </div>
                    <ArrowLeft
                      className="size-4 shrink-0 transition-transform duration-[120ms] group-hover:-translate-x-1"
                      strokeWidth={1.6}
                    />
                  </div>
                </Link>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
