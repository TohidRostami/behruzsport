import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/shared/json-ld";
import { ProductCard } from "@/components/shared/product-card";
import { ProductDetail } from "@/components/shop/product-detail";
import { siteConfig, siteUrl } from "@/lib/content";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries/products";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

// The route param arrives percent-encoded for non-ASCII slugs.
const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug(decode((await params).slug));
  if (!product) return { title: "محصول پیدا نشد", robots: { index: false } };
  const description =
    product.metaDescription || product.description.replace(/\s+/g, " ").slice(0, 160);
  const image = product.images[0]?.url;
  return {
    title: product.metaTitle || product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.metaTitle || product.name,
      description,
      type: "website",
      ...(image ? { images: [{ url: image }] } : {}),
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug(decode((await params).slug));
  if (!product) notFound();
  const related = await getRelatedProducts(product.id, product.category.id, 4);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.description,
          image: product.images.map((i) => i.url),
          category: product.category.title,
          brand: { "@type": "Brand", name: siteConfig.site.name },
          ...(product.reviewCount && product.rating
            ? {
                aggregateRating: {
                  "@type": "AggregateRating",
                  ratingValue: product.rating,
                  reviewCount: product.reviewCount,
                },
              }
            : {}),
          offers: {
            "@type": "Offer",
            url: `${siteUrl}/products/${product.slug}`,
            // Prices are stored in Toman; schema.org wants the ISO currency (Rial).
            priceCurrency: "IRR",
            price: product.price * 10,
            availability: product.inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          },
        }}
      />

      <div className="mx-auto w-full max-w-[1280px] px-4 pb-16 pt-6 lg:px-8">
        <nav aria-label="مسیر" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-body">
          <Link href="/" className="hover:text-ink">خانه</Link>
          <span aria-hidden="true">/</span>
          <Link href="/products" className="hover:text-ink">فروشگاه</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/products/category/${product.category.slug}`} className="hover:text-ink">
            {product.category.title}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-ink">{product.name}</span>
        </nav>

        <ProductDetail product={product} />

        {related.length > 0 && (
          <section className="mt-16 border-t border-line pt-10">
            <h2 className="mb-6 font-heading text-xl font-semibold">محصولات مرتبط</h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
