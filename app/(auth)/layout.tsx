import { Suspense, type ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

// Sign-in pages read the session and site settings on every request.
export const dynamic = "force-dynamic";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-14 border-b border-line bg-paper lg:h-16" />}>
        <SiteHeader />
      </Suspense>
      <main className="flex flex-1 items-center justify-center bg-sand px-4 py-10 lg:py-16">{children}</main>
      <SiteFooter />
    </div>
  );
}
