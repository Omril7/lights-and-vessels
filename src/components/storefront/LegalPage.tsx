import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSiteContent } from "@/lib/content";
import { LEGAL_PAGES, type LegalContent, type LegalPageId } from "@/lib/legal";
import { whatsappUrl, cn } from "@/lib/utils";

/**
 * Legal document (no mockup — built from the design system): one text column
 * of at most 75 characters, a quiet switcher between the documents, the title,
 * hairline-separated sections and a contact row.
 */
export async function LegalPage({
  page,
  title,
  intro,
  lastUpdated,
  sections,
}: LegalContent & { page: LegalPageId }) {
  const [t, tFooter, locale] = await Promise.all([
    getTranslations("legal"),
    getTranslations("footer"),
    getLocale(),
  ]);
  const content = await getSiteContent({ locale });

  return (
    <div className="px-page pt-12">
      <div className="mx-auto w-full max-w-[var(--measure)]">
        {/* Document switcher */}
        <nav aria-label={t("documents")} className="-mx-1.5 flex flex-wrap gap-x-1.5">
          {LEGAL_PAGES.map((p) => (
            <Link
              key={p}
              href={`/legal/${p}`}
              aria-current={p === page ? "page" : undefined}
              className={cn(
                "flex min-h-touch items-center px-1.5 text-ui underline-offset-[5px] transition-colors hover:text-accent",
                p === page ? "underline" : ""
              )}
            >
              {tFooter(p)}
            </Link>
          ))}
        </nav>

        <header className="mt-g-l border-b border-ink pb-8">
          <h1 className="font-serif text-title font-light">{title}</h1>
          {lastUpdated && (
            <p className="mt-3 text-meta text-ink-soft">
              {t("lastUpdated")}
              {lastUpdated}
            </p>
          )}
          {intro && <p className="mt-5 text-body">{intro}</p>}
        </header>

        <div className="legal-prose">
          {sections.map((s, i) => (
            <section key={i} className="border-b border-hairline py-8">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  a: ({ href = "", children }) =>
                    href.startsWith("/") ? (
                      <Link href={href}>{children}</Link>
                    ) : (
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        {children}
                      </a>
                    ),
                }}
              >
                {s}
              </ReactMarkdown>
            </section>
          ))}
        </div>

        {/* Contact */}
        <div className="mt-12 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-serif text-name">{t("question")}</p>
          <div className="flex flex-wrap gap-2.5">
            {content.whatsapp_number && (
              <a
                href={whatsappUrl(content.whatsapp_number)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-12 items-center border border-ink px-10 text-ui transition-colors hover:bg-ink hover:text-paper"
              >
                {t("whatsapp")}
              </a>
            )}
            {content.contact_email && (
              <a
                href={`mailto:${content.contact_email}`}
                className="flex min-h-12 items-center border border-ink px-10 text-ui transition-colors hover:bg-ink hover:text-paper"
              >
                {t("email")}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
