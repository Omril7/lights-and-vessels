import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { type SocialLink } from "@/lib/content";

const INSTAGRAM_HANDLE = "@orot.vekelim";
const INSTAGRAM_FALLBACK = "https://www.instagram.com/orot.vekelim/";

/**
 * The shared footer: a hairline on top, then © on the start side, the legal
 * links in the middle and the Instagram handle on the end side.
 */
export async function Footer({ socialLinks }: { socialLinks: SocialLink[] }) {
  const t = await getTranslations("footer");
  const year = new Date().getFullYear();
  const instagram =
    socialLinks.find((l) => l.platform.toLowerCase() === "instagram")?.url || INSTAGRAM_FALLBACK;

  const LEGAL_LINKS = [
    { href: "/legal/terms", label: t("terms") },
    { href: "/legal/shipping", label: t("shipping") },
    { href: "/legal/returns", label: t("returnsShort") },
    { href: "/legal/accessibility", label: t("accessibility") },
  ];

  return (
    <footer className="mx-page mt-[120px] flex flex-wrap items-center justify-between gap-4 border-t border-hairline pb-20 pt-5 text-meta">
      <span>{t("copyrightShort", { year })}</span>
      <nav aria-label={t("legalLabel")} className="flex flex-wrap gap-x-5">
        {LEGAL_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="flex min-h-touch items-center transition-colors hover:text-accent"
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <a
        href={instagram}
        target="_blank"
        rel="noopener noreferrer"
        lang="en"
        dir="ltr"
        className="flex min-h-touch items-center transition-colors hover:text-accent"
      >
        {INSTAGRAM_HANDLE}
      </a>
    </footer>
  );
}
