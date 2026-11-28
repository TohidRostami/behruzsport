import { Suspense, type ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { WhatsAppButton } from "@/components/home/whatsapp-questionbox";
import { RouteTransitionProvider } from "@/components/shared/route-transition-provider";
import { WishlistProvider } from "@/components/shared/wishlist-provider";

export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <RouteTransitionProvider barClassName="bg-ink">
      <WishlistProvider>
        <div className="flex min-h-screen flex-col">
          {/* The header reads the URL (search box), so it streams in on its own. */}
          <Suspense fallback={<div className="h-14 border-b border-line bg-paper lg:h-16" />}>
            <SiteHeader />
          </Suspense>
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <WhatsAppButton />
        </div>
      </WishlistProvider>
    </RouteTransitionProvider>
  );
}
