import { CategoryShowcase } from "@/components/home/category-showcase";
import { HeroSection } from "@/components/home/hero-section";
import { ManifestoBanner } from "@/components/home/manifesto-banner";
import { NewArrivals } from "@/components/home/new-arrivals";
import { JsonLd } from "@/components/shared/json-ld";
import { siteConfig, siteUrl } from "@/lib/content";
import { getHeroImages } from "@/lib/queries/hero-images";
import { getCategoriesCached, getHomeData } from "@/lib/queries/products";

// Reads the catalog; the cached loaders below keep it cheap.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [home, categories, heroImages] = await Promise.all([
    getHomeData(),
    getCategoriesCached(),
    getHeroImages({ activeOnly: true }).catch(() => []),
  ]);
  const { hero, categories: catContent, newArrivals, manifesto } = siteConfig.home;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: siteConfig.site.name,
          url: siteUrl,
          description: siteConfig.site.description,
        }}
      />
      <HeroSection
        hero={hero}
        images={heroImages.map((i) => ({ id: i.id, url: i.url }))}
      />
      <CategoryShowcase
        content={catContent}
        categories={categories}
        counts={home.categoryCounts}
      />
      <NewArrivals
        content={newArrivals}
        products={home.newArrivals}
        total={home.totalProducts}
      />
      <ManifestoBanner content={manifesto} />
    </>
  );
}
