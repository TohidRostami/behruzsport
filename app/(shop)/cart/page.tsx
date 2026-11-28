import type { Metadata } from "next";
import { CartView } from "@/components/shop/cart-view";
import { getSiteSettingsCached } from "@/lib/queries/settings";

export const metadata: Metadata = { title: "سبد خرید", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CartPage() {
  const s = await getSiteSettingsCached();
  return (
    <CartView
      shipping={{
        freeShippingThreshold: s.freeShippingThreshold,
        standardShippingCost: s.standardShippingCost,
      }}
    />
  );
}
