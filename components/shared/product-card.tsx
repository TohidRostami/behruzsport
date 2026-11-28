import Link from "next/link";
import Image from "next/image";
import { ProductPlaceholder } from "@/components/shared/product-placeholder";
import { discountPercent, formatPrice, toPersianDigits } from "@/lib/format";
import type { ProductDTO } from "@/lib/types";

/** The catalog card from the design: hairline border, 3:4 image well, name and price on one row. */
export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductDTO;
  priority?: boolean;
}) {
  const off = discountPercent(product.price, product.compareAtPrice);
  const firstColor = product.colors[0];
  const image =
    product.images.find((i) => i.colorId === firstColor?.id) ??
    product.images[0];
  const soldOut = !product.inStock;
  const badge = soldOut
    ? { text: "ناموجود", cls: "bg-sale text-white" }
    : off > 0
      ? { text: `${toPersianDigits(off)}٪ تخفیف`, cls: "bg-ink text-white" }
      : product.isNew
        ? { text: "جدید", cls: "bg-white text-ink-soft border border-line" }
        : null;

  const detail = [
    product.category.title,
    product.colors.length > 1
      ? `${toPersianDigits(product.colors.length)} رنگ`
      : product.colors[0]?.name,
  ]
    .filter(Boolean)
    .join(" // ");

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full min-w-0 flex-col rounded-sm border border-line bg-white transition-colors duration-[120ms] hover:border-ink"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-sand-2">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt ?? product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            priority={priority}
            className={
              "object-cover transition-transform duration-[220ms] ease-out group-hover:scale-[1.03]" +
              (soldOut ? " opacity-60" : "")
            }
          />
        ) : (
          <ProductPlaceholder
            categorySlug={product.category.slug}
            tint={firstColor?.hexValue}
          />
        )}
        {badge && (
          <span
            className={`pointer-events-none absolute right-2 top-2 rounded-sm px-2 py-1 text-[11px] font-medium ${badge.cls}`}
          >
            {badge.text}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-1 p-3 sm:p-4">
        <p className="line-clamp-2 text-xs text-body">{product.category.title}</p>
        <div className="flex flex-col gap-1 sm:flex sm:justify-between sm:gap-3">
          <h3 className="line-clamp-1 sm:truncate text-[15px] font-semibold leading-6">
            {product.name}
          </h3>
          <div className="flex shrink-0 flex-row items-baseline gap-2 sm:items-center sm:gap-0">
            <span className="whitespace-nowrap text-[13px] font-medium tabular-nums">
              <span className="text-[11px] text-body">تومان</span>{" "}
              {formatPrice(product.price)}{" "}
            </span>
            {product.compareAtPrice &&
              product.compareAtPrice > product.price && (
                <span className="text-[11px] text-outline line-through tabular-nums">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
          </div>
        </div>
      </div>
    </Link>
  );
}
