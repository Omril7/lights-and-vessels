import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/catalog";
import { ProductStage } from "@/components/storefront/ProductStage";
import { StampBuyButton } from "@/components/storefront/StampBuyButton";
import { ProductAccordion } from "@/components/storefront/ProductAccordion";
import { renderMarkdown, localize, formatPrice } from "@/lib/utils";
import { isSoldOut, isComingSoon, displayName } from "@/lib/product-status";
import { alternatesFor, localePath } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const { locale, slug } = params;
  const product = await getProduct(slug);
  if (!product) return { title: locale === "en" ? "Item not found" : "פריט לא נמצא" };
  const name = displayName(product, locale);
  const rawDesc = localize(product, "description", locale);
  const description = rawDesc.replace(/[#*\n]/g, " ").slice(0, 150);
  const firstImage = product.images[0]?.url;
  return {
    title: name,
    description,
    alternates: alternatesFor(locale, `/shop/${product.slug}`),
    openGraph: {
      type: "website",
      title: name,
      description,
      url: localePath(locale, `/shop/${product.slug}`),
      locale: locale === "en" ? "en_US" : "he_IL",
      images: firstImage ? [{ url: firstImage, alt: name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: name,
      description,
      images: firstImage ? [firstImage] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const [product, locale, t, tHome] = await Promise.all([
    getProduct(params.slug),
    getLocale(),
    getTranslations("product"),
    getTranslations("home"),
  ]);
  if (!product) notFound();

  const name = displayName(product, locale);
  const description = localize(product, "description", locale);
  const materials = localize(product, "materials", locale);
  const soldOut = isSoldOut(product);
  const comingSoon = isComingSoon(product);
  const dimensions = [product.height, product.width, product.depth]
    .filter((d): d is number => d != null)
    .join(" × ");

  // One short line about the piece: "פריט יחיד · אריח עתיק שנאסף ביד, ברזל מחושל."
  const intro = [product.isUnique ? t("oneOfAKind") : null, materials || null]
    .filter(Boolean)
    .join(" · ");

  // "בסיס: … · מידות: [גובה × רוחב] ס״מ · 2026"
  const materialsLine = [
    materials || null,
    // dimensions isolated left-to-right (U+2066…U+2069) so "20 × 12" keeps its order in RTL
    `${t("size")}: ${dimensions ? `⁦${dimensions}⁩` : t("dimsPlaceholder")} ${t("cm")}`,
    product.year ? String(product.year) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://lights-and-vessels.vercel.app";
  const pageUrl = `${siteUrl}${localePath(locale, `/shop/${product.slug}`)}`;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: description.replace(/[#*\n]/g, " ").slice(0, 300),
    image: product.images.map((i) => i.url),
    sku: product.id,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "ILS",
      availability: soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      url: pageUrl,
    },
  };

  const textLink = "underline underline-offset-4 transition-colors hover:text-accent";

  return (
    <div className="flex flex-col gap-10 px-page pb-[120px] pt-8 min-[820px]:flex-row-reverse min-[820px]:items-start min-[820px]:gap-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Photos — about 2/3 of the width */}
      <div className="min-w-0 flex-1">
        <ProductStage images={product.images} name={name} />
      </div>

      {/* Info — a 400px column that sticks while the photos scroll */}
      <section
        aria-label={t("info")}
        className="flex min-w-0 flex-col gap-7 min-[820px]:sticky min-[820px]:top-8 min-[820px]:w-[var(--pdp-info-width)] min-[820px]:shrink-0 min-[820px]:pt-6"
      >
        <div className="flex flex-col gap-1.5">
          <h1 className="font-serif text-title font-light">{name}</h1>
          <span className={comingSoon ? "text-price text-ink-muted" : "text-price font-normal"}>
            {comingSoon
              ? t("comingSoon")
              : product.price > 0
                ? formatPrice(product.price)
                : tHome("priceTbd")}
          </span>
        </div>

        {intro && <p className="text-body">{intro.replace(/\.$/, "")}.</p>}

        <StampBuyButton product={product} />

        <ProductAccordion
          items={[
            {
              id: "description",
              label: t("description"),
              content: description ? (
                <div
                  className="prose-art max-w-[var(--measure)]"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(description) }}
                />
              ) : (
                <p>{t("descriptionPlaceholder")}</p>
              ),
            },
            {
              id: "materials",
              label: t("materialsAndSize"),
              content: <p>{materialsLine}</p>,
            },
            {
              id: "care",
              label: t("care"),
              content: <p>{t("carePlaceholder")}</p>,
            },
            {
              id: "shipping",
              label: t("shippingReturns"),
              content: (
                <>
                  <p>{t("shippingPlaceholder")}</p>
                  <p className="mt-2 flex flex-wrap gap-x-4 text-meta">
                    <Link href="/legal/shipping" className={textLink}>
                      {t("shippingPolicyLink")}
                    </Link>
                    <Link href="/legal/returns" className={textLink}>
                      {t("returnsPolicyLink")}
                    </Link>
                  </p>
                </>
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}
