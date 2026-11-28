import { SiteHeaderClient } from "@/components/layout/site-header-client";
import { getCategoriesCached } from "@/lib/queries/products";
import { siteConfig } from "@/lib/content";

export async function SiteHeader() {
  const categories = await getCategoriesCached()
    .then((list) => list.map((c) => ({ slug: c.slug, title: c.title })))
    .catch((error) => {
      console.error("[SiteHeader] could not load categories:", error);
      return [];
    });

  return <SiteHeaderClient links={siteConfig.nav.main} categories={categories} />;
}
