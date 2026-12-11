import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { getGalleryProject as getProject } from "@/lib/catalog";
import { Link } from "@/i18n/navigation";
import { alternatesFor } from "@/lib/seo";
import { localize, renderMarkdown } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const project = await getProject(params.slug);
  if (!project) return {};
  return {
    title: localize(project, "title", params.locale),
    alternates: alternatesFor(params.locale, `/gallery/${project.slug}`),
    openGraph: project.images[0] ? { images: [{ url: project.images[0].url }] } : undefined,
  };
}

/** One gallery project: title, year, text, then its photos in a single column. */
export default async function GalleryProjectPage({ params }: { params: { slug: string } }) {
  const [project, locale, t] = await Promise.all([
    getProject(params.slug),
    getLocale(),
    getTranslations("gallery"),
  ]);
  if (!project) notFound();

  const title = localize(project, "title", locale);
  const description = project.description_he ? localize(project, "description", locale) : "";
  const meta = [localize(project, "location", locale), project.year].filter(Boolean).join(", ");

  // Not designed yet: built like the product page — photos, plus a narrow
  // text column that sticks while they scroll.
  return (
    <article className="flex flex-col gap-10 px-page pb-[120px] pt-8 min-[820px]:flex-row-reverse min-[820px]:items-start min-[820px]:gap-16">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        {project.images.map((img, i) => (
          <div
            key={img.id}
            // Never taller than the screen: width is capped at 4/5 of the viewport height.
            className="relative mx-auto aspect-[4/5] w-full max-w-[calc((100svh_-_4rem)*0.8)] overflow-hidden bg-hairline"
          >
            <Image
              src={img.url}
              alt={localize(img, "alt", locale) || title}
              fill
              priority={i === 0}
              quality={90}
              sizes="(max-width: 819px) 100vw, 66vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      <div className="flex min-w-0 flex-col gap-7 min-[820px]:sticky min-[820px]:top-8 min-[820px]:w-[var(--pdp-info-width)] min-[820px]:shrink-0 min-[820px]:pt-6">
        <header className="flex flex-col gap-1.5">
          <h1 className="font-serif text-title font-light">{title}</h1>
          {meta && <p className="text-meta text-ink-soft">{meta}</p>}
        </header>

        {description && (
          <div
            className="prose-art text-body"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(description) }}
          />
        )}

        <Link href="/gallery" className="self-start text-ui underline underline-offset-[5px] transition-colors hover:text-accent">
          {t("back")}
        </Link>
      </div>
    </article>
  );
}
