import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { getSiteContent, parseSocialLinks } from "@/lib/content";
import { renderMarkdown, whatsappUrl } from "@/lib/utils";
import { alternatesFor } from "@/lib/seo";

export const dynamic = "force-dynamic";

const ABOUT_DESCRIPTION: Record<string, string> = {
  he: "על האמן, הסטודיו, ומלאכת היד שמאחורי כל פריט.",
  en: "About the artist, the studio, and the handcraft behind each piece.",
};

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  const t = await getTranslations({ locale, namespace: "about" });
  return {
    title: t("label"),
    description: ABOUT_DESCRIPTION[locale] ?? ABOUT_DESCRIPTION.he,
    alternates: alternatesFor(locale, `/about`),
  };
}

/**
 * About — laid out like a printed product sheet: one square photo, one block
 * of text exactly as wide as the photo, and a contact button.
 */
export default async function AboutPage() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("about")]);
  const content = await getSiteContent({ locale });

  const email = content.contact_email?.trim();
  const contactHref = email
    ? `mailto:${email}`
    : content.whatsapp_number
      ? whatsappUrl(content.whatsapp_number, content.whatsapp_message)
      : null;
  const instagram =
    parseSocialLinks(content.social_links).find((l) => l.platform.toLowerCase() === "instagram")?.url ||
    "https://www.instagram.com/orot.vekelim/";

  return (
    <article className="flex flex-col items-center px-page pt-g-l text-center">
      <h1 className="sr-only">{t("title")}</h1>

      <div className="relative aspect-square w-full bg-hairline min-[820px]:w-[var(--about-photo-width)]">
        {content.about_portrait && (
          <Image
            src={content.about_portrait}
            alt={t("portraitAlt")}
            fill
            priority
            sizes="(max-width: 819px) 100vw, 60vw"
            className="object-cover"
            style={{ objectPosition: "50% 30%" }}
          />
        )}
      </div>

      {content.about_text && (
        <div
          className="about-text mt-g-m w-full text-body tracking-[0.03em] min-[820px]:w-[var(--about-photo-width)]"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(content.about_text) }}
        />
      )}

      <div className="mt-g-l flex flex-col items-center gap-4 text-meta">
        {contactHref && (
          <a
            href={contactHref}
            {...(contactHref.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="flex min-h-12 items-center border border-ink px-10 text-ui transition-colors hover:bg-ink hover:text-paper"
          >
            {t("contact")}
          </a>
        )}
        <a
          href={instagram}
          target="_blank"
          rel="noopener noreferrer"
          lang="en"
          dir="ltr"
          className="flex min-h-touch items-center transition-colors hover:text-accent"
        >
          @orot.vekelim
        </a>
      </div>
    </article>
  );
}
