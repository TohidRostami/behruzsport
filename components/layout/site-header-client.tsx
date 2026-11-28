"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  LayoutDashboard,
  Menu,
  Search,
  ShoppingBag,
  User,
} from "lucide-react";
import {
  CategoryNavDropdown,
  type HeaderCategory,
} from "@/components/layout/category-nav-dropdown";
import { MobileCategoryMenu } from "@/components/layout/mobile-category-menu";
import { Logo } from "@/components/shared/logo";
import { SearchDialog } from "@/components/layout/search-dialog";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import { useCartCount } from "@/lib/store/cart";
import { useHydrated } from "@/lib/use-hydrated";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { NavLink } from "@/lib/content";

/** Up to this many categories sit in the bar itself; more than that move into one dropdown. */
const INLINE_CATEGORIES = 4;

function isActive(pathname: string, search: string, href: string) {
  const [path, query] = href.split("?");
  if (path === "/") return pathname === "/";
  if (path === "/products") {
    // "/products", "/products?sort=newest" and "/products?sale=1" are three different tabs.
    if (pathname !== "/products") return false;
    const here = new URLSearchParams(search);
    if (!query) return !here.get("sort") && !here.get("sale") && !here.get("q");
    const want = new URLSearchParams(query);
    return [...want.entries()].every(([k, v]) => here.get(k) === v);
  }
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function SiteHeaderClient({
  links,
  categories,
}: {
  links: NavLink[];
  categories: HeaderCategory[];
}) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const hydrated = useHydrated();
  const cartCount = useCartCount();

  const role = (session?.user as { role?: string } | undefined)?.role;
  const isStaff = role === "ADMIN" || role === "SUBADMIN";
  const categoryActive = pathname.startsWith("/products/category/");
  const inlineCategories = categories.length <= INLINE_CATEGORIES;

  const iconBtn =
    "inline-flex size-9 items-center justify-center rounded-sm transition-colors duration-[120ms] hover:bg-sand-2";

  const navLink = (active: boolean) =>
    cn(
      "border-b py-0.5 text-sm transition-colors duration-[120ms]",
      active
        ? "border-ink font-medium text-ink-soft"
        : "border-transparent text-body hover:text-ink-soft",
    );

  const cartLabel =
    hydrated && cartCount > 0 ? toPersianDigits(cartCount) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-14 w-full max-w-[1280px] items-center justify-between gap-6 px-4 lg:h-16 lg:px-8">
        {/* Start: menu + search on mobile, wordmark on desktop */}
        <div className="flex items-center gap-1 lg:gap-0">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="منو"
            className={cn(iconBtn, "lg:hidden")}
          >
            <Menu className="size-5" strokeWidth={1.5} />
          </button>

          <Link
            href="/"
            aria-label="بهروز اسپرت — صفحه‌ی اصلی"
            className="hidden lg:block"
          >
            <Logo />
          </Link>
        </div>

        {/* Mobile: wordmark centred */}
        <Link
          href="/"
          aria-label="بهروز اسپرت — صفحه‌ی اصلی"
          className="lg:hidden"
        >
          <Logo className="items-center" />
        </Link>

        <nav
          aria-label="منوی اصلی"
          className="hidden items-center gap-8 lg:flex"
        >
          {links.map((l) =>
            l.href === "/categories" ? (
              <CategoryNavDropdown
                key={l.href}
                categories={categories}
                active={categoryActive}
                pathname={pathname}
              />
            ) : (
              <Link
                key={l.href}
                href={l.href}
                aria-current={
                  isActive(pathname, search, l.href) ? "page" : undefined
                }
                className={navLink(isActive(pathname, search, l.href))}
              >
                {l.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-1.5 lg:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="جستجو"
            className={cn(iconBtn, "hidden lg:inline-flex")}
          >
            <Search className="size-5" strokeWidth={1.5} />
          </button>
          <Link
            href={hydrated && session ? "/account" : "/login"}
            aria-label={session ? "حساب کاربری" : "ورود یا ثبت‌نام"}
            className={cn(iconBtn, "hidden sm:inline-flex")}
          >
            <User className="size-5" strokeWidth={1.5} />
          </Link>
          {isStaff && (
            <Link
              href="/admin"
              aria-label="پنل مدیریت"
              title="پنل مدیریت"
              className={cn(iconBtn, "hidden sm:inline-flex")}
            >
              <LayoutDashboard className="size-5" strokeWidth={1.5} />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="جستجو"
            className={cn(iconBtn, "lg:hidden")}
          >
            <Search className="size-4" strokeWidth={1.5} />
          </button>
          <Link
            href="/cart"
            aria-label={cartLabel ? `سبد خرید، ${cartLabel} کالا` : "سبد خرید"}
            className="inline-flex items-center gap-1 rounded-sm bg-ink px-2 py-1.5 text-white transition-colors duration-[120ms] hover:bg-ink-soft lg:px-4"
          >
            <ShoppingBag
              className="size-4"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <span className="text-xs tabular-nums lg:hidden">
              {cartLabel ?? "۰"}
            </span>
          </Link>
        </div>
      </div>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      {/* mobile menu */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="right" className="flex h-dvh flex-col gap-0 p-0">
          <SheetTitle className="sr-only">منوی سایت</SheetTitle>
          <SheetDescription className="sr-only">
            پیوندهای اصلی فروشگاه
          </SheetDescription>

          <div className="shrink-0 border-b border-line px-5 py-5">
            <Logo />
          </div>

          <nav
            aria-label="منوی موبایل"
            className="min-h-0 flex-1 overflow-y-auto px-5 py-2"
          >
            {links.map((l) =>
              l.href === "/categories" ? (
                <MobileCategoryMenu
                  categories={categories}
                  active={categoryActive}
                  onNavigate={() => setMenuOpen(false)}
                />
              ) : (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between border-b border-line/60 py-3.5 text-base"
                >
                  <span
                    className={cn(
                      isActive(pathname, search, l.href) && "font-semibold",
                    )}
                  >
                    {l.label}
                  </span>
                  <ArrowLeft
                    className="size-4 text-outline"
                    strokeWidth={1.5}
                  />
                </Link>
              ),
            )}
          </nav>

          <div className="flex shrink-0 flex-col gap-2 border-t border-line px-5 py-4">
            <Link
              href={hydrated && session ? "/account" : "/login"}
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center gap-3 rounded-sm border border-line py-2.5 pr-4 text-base transition-colors hover:border-ink"
            >
              <User className="size-5" strokeWidth={1.5} />
              <span>{session ? "حساب کاربری من" : "ورود یا ثبت‌نام"}</span>
            </Link>
            {isStaff && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center gap-3 rounded-sm border border-line py-2.5 pr-4 text-base transition-colors hover:border-ink"
              >
                <LayoutDashboard className="size-4" strokeWidth={1.5} />
                <span>پنل مدیریت</span>
              </Link>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
