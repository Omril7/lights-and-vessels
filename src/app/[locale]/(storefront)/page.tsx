import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { getStoreCategories, getStoreProducts } from "@/lib/catalog";
import { getSiteContent } from "@/lib/content";
import { ShopGrid } from "@/components/storefront/ShopGrid";
import { alternatesFor } from "@/lib/seo";
import { localize } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Hero ratio is a per-photo setting (site content `hero_ratio`). */
const HERO_RATIOS: Record<string, string> = {
  "16:9": "16 / 9",
  "3:2": "3 / 2",
  "21:9": "21 / 9",
};

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  return { alternates: alternatesFor(params.locale, "/") };
}

/**
 * Home + Store, one page: a full-bleed hero with the header over it, the
 * tagline row, then the store (filters + product grid) at #shop.
 */
export default async function HomePage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("home")]);
  const [content, categories, products] = await Promise.all([
    getSiteContent({ locale }),
    getStoreCategories(),
    getStoreProducts(),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://lights-and-vessels.vercel.app";
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "אורות וכלים",
    url: siteUrl,
    logo: `${siteUrl}/logo-ink.png`,
  };

  const heroImage = content.hero_image;
  const heroRatio = HERO_RATIOS[(content.hero_ratio ?? "").trim()] ?? HERO_RATIOS["16:9"];
  const tagline = content.hero_title?.trim() || t("tagline");
  const initialCategory = categories.some((c) => c.slug === searchParams.category)
    ? searchParams.category!
    : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* Hero — full bleed; the header (Navbar) sits over it */}
      <section id="home-hero" aria-label={t("heroLabel")} className="relative bg-ink">
        <div className="relative min-h-[320px] w-full" style={{ aspectRatio: heroRatio }}>
          {heroImage && (
            <Image
              src={heroImage}
              alt={content.hero_image_alt?.trim() || ""}
              fill
              priority
              quality={85}
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: "50% 40%" }}
            />
          )}
        </div>
      </section>

      <div className="px-page">
        {/* Tagline row */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-g-m gap-y-2 border-b border-hairline pb-5 pt-4">
          <h1 className="font-serif text-tagline font-light">{tagline}</h1>
          <span lang="en" dir="ltr" className="text-meta tracking-latin">
            {t("latin")}
          </span>
        </div>

        <ShopGrid
          products={products}
          categories={categories.map((c) => ({ id: c.id, slug: c.slug, name: localize(c, "name", locale) }))}
          initialCategory={initialCategory}
        />
      </div>
    </>
  );
}
