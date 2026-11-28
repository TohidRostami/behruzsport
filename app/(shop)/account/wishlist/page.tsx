import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/shared/product-card";
import { prisma } from "@/lib/db";
import { getProductsByIds } from "@/lib/queries/products";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "علاقه‌مندی‌ها", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const session = await requireUser("/account/wishlist");
  const rows = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: { productId: true },
  });
  const products = await getProductsByIds(rows.map((r) => r.productId));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="border-b border-line pb-6 font-heading text-2xl font-semibold lg:text-[32px]">علاقه‌مندی‌ها</h1>
      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <p className="rounded-sm border border-dashed border-line bg-white px-6 py-12 text-center text-sm text-body">
          هنوز محصولی ذخیره نکرده‌اید.{" "}
          <Link href="/products" className="border-b border-ink text-ink">
            مشاهده‌ی محصولات
          </Link>
        </p>
      )}
    </div>
  );
}
