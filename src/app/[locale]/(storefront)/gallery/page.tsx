import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { getGalleryProjects, getSoldProducts } from "@/lib/catalog";
import { getSiteContent, parseSocialLinks } from "@/lib/content";
import { Link } from "@/i18n/navigation";
import { displayName } from "@/lib/product-status";
import { alternatesFor } from "@/lib/seo";
import { cn, localize } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: "gallery" });
  return {
    title: t("title"),
    description: t("subtitle"),
    alternates: alternatesFor(params.locale, "/gallery"),
  };
}

type Entry = {
  key: string;
  href: string;
  image: string | null;
  alt: string;
  title: string;
  location: string;
  year: number | null;
  kind: "sold" | "project";
  date: Date;
};

/**
 * Each image keeps its own frame so the rows look collected, not uniform.
 * There's no per-item ratio field yet, so the frames follow the mockup's
 * rhythm (3:4, 4:3, 4:5, 1:1…).
 */
const FRAMES = ["aspect-[3/4]", "aspect-[4/3]", "aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[4/3]"];

const INSTAGRAM_HANDLE = "@orot.vekelim";

/** Gallery: published projects + sold pieces, newest year first. */
export default async function GalleryPage() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("gallery")]);
  const [content, projects, sold] = await Promise.all([
    getSiteContent({ locale }),
    getGalleryProjects(),
    getSoldProducts(),
  ]);

  const entries: Entry[] = [
    ...projects.map((p) => ({
      key: `p-${p.id}`,
      href: `/gallery/${p.slug}`,
      image: p.images[0]?.url ?? null,
      alt: (p.images[0] && localize(p.images[0], "alt", locale)) || localize(p, "title", locale),
      title: localize(p, "title", locale),
      location: localize(p, "location", locale) || "",
      year: p.year,
      kind: "project" as const,
      date: p.createdAt,
    })),
    ...sold.map((p) => ({
      key: `s-${p.id}`,
      href: `/shop/${p.slug}`,
      image: p.images[0]?.url ?? null,
      alt: (p.images[0] && localize(p.images[0], "alt", locale)) || displayName(p, locale),
      title: displayName(p, locale),
      location: "",
      year: p.year,
      kind: "sold" as const,
      date: p.updatedAt,
    })),
  ].sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || b.date.getTime() - a.date.getTime());

  const year = (e: Entry) => (e.year ? String(e.year) : t("yearPh"));
  // Projects: "location, year"; location is optional.
  const meta = (e: Entry) =>
    e.kind === "sold"
      ? `${t("sold")} · ${year(e)}`
      : [e.location, year(e)].filter(Boolean).join(", ");

  const instagram =
    parseSocialLinks(content.social_links).find((l) => l.platform.toLowerCase() === "instagram")?.url ||
    "https://www.instagram.com/orot.vekelim/";
  const phone = content.whatsapp_number?.trim();
  const email = content.contact_email?.trim();
  const contactLink = "flex min-h-touch items-center transition-colors hover:text-accent";

  return (
    <div className="px-page pt-12">
      <h1 className="sr-only">{t("title")}</h1>

      {entries.length === 0 ? (
        <p className="py-g-l text-center text-body text-ink-soft">{t("empty")}</p>
      ) : (
        <ul className="grid grid-cols-1 items-start gap-x-4 gap-y-16 min-[560px]:grid-cols-2 min-[560px]:gap-y-[120px] min-[900px]:grid-cols-3">
          {entries.map((e, i) => (
            <li key={e.key}>
              <Link href={e.href} className="group flex flex-col gap-3 text-ink hover:text-ink">
                <div className={cn("relative w-full overflow-hidden bg-hairline", FRAMES[i % FRAMES.length])}>
                  {e.image && (
                    <Image
                      src={e.image}
                      alt={e.alt}
                      fill
                      sizes="(max-width: 559px) 100vw, (max-width: 899px) 50vw, 33vw"
                      className="object-cover"
                    />
                  )}
                </div>
                <span className="flex flex-col">
                  <span className="font-serif text-price font-normal leading-[1.4]">
                    {e.title}
                  </span>
                  <span className="text-meta text-ink-soft">{meta(e)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* Designers & architects */}
      <section
        aria-labelledby="designers-heading"
        className="mt-[160px] grid gap-x-16 gap-y-g-m border-t border-ink pt-5 min-[820px]:grid-cols-2"
      >
        <h2 id="designers-heading" className="font-serif text-tagline font-light">
          {t("designersHeading")}
        </h2>
        <div className="flex max-w-[52ch] flex-col gap-5 text-body">
          <p>{t("designersText")}</p>
          <p className="flex flex-wrap gap-x-6">
            {email ? (
              <a href={`mailto:${email}`} dir="ltr" className={contactLink}>
                {email}
              </a>
            ) : (
              <span className="flex min-h-touch items-center">{t("emailPh")}</span>
            )}
            {phone ? (
              <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} dir="ltr" className={contactLink}>
                {phone}
              </a>
            ) : (
              <span className="flex min-h-touch items-center">{t("phonePh")}</span>
            )}
            <a href={instagram} target="_blank" rel="noopener noreferrer" lang="en" dir="ltr" className={contactLink}>
              {INSTAGRAM_HANDLE}
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
