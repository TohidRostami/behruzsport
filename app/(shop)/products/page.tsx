import type { Metadata } from "next";
import { ShopView } from "@/components/shop/shop-view";
import { parseShopParams } from "@/lib/shop-url";

export const dynamic = "force-dynamic";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const params = parseShopParams(await searchParams);
  const title = params.q ? `جستجوی «${params.q}»` : params.sale ? "کالاهای تخفیف‌دار" : "همه‌ی محصولات";
  // Filtered, searched and paged views are for people; only the plain list is indexed.
  const plain = !params.q && !params.sale && params.sizes.length === 0 && params.colors.length === 0 && params.price === "all" && params.page === 1;
  return {
    title,
    description: "پوشاک ورزشی بهروز اسپرت؛ لگینگ، تی‌شرت، هودی و شورت با ارسال به سراسر ایران.",
    alternates: { canonical: "/products" },
    robots: plain ? undefined : { index: false, follow: true },
  };
}

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const params = parseShopParams(await searchParams);
  return <ShopView category={null} params={params} />;
}
