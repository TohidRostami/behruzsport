import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopView } from "@/components/shop/shop-view";
import { getCategoryBySlug } from "@/lib/queries/products";
import { parseShopParams } from "@/lib/shop-url";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "دسته‌بندی پیدا نشد", robots: { index: false } };
  return {
    title: category.title,
    description: category.description ?? `خرید ${category.title} از بهروز اسپرت`,
    alternates: { canonical: `/products/category/${category.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  return <ShopView category={category} params={parseShopParams(await searchParams)} />;
}
