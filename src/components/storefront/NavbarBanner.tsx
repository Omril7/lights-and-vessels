"use client";

import { Link } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useTranslations } from "next-intl";

/**
 * Top-of-page announcement: one quiet line of small ink text on white,
 * above the header (no strip colour, no dividing line). Content is controlled by the artist via
 * SiteContent (keys: `banner_enabled`, `banner_text`, `banner_link`).
 * Dismissible per-text, scoped to the browser session (sessionStorage):
 *   - A new browser session always shows the banner again.
 *   - Even within the same session, changing `banner_text` re-shows the
 *     banner because the dismiss key includes the current text.
 */
export function NavbarBanner({
  text,
  href,
}: {
  text: string;
  href?: string;
}) {
  const t = useTranslations("banner");
  const [dismissed, setDismissed] = useState(true); // start hidden to avoid flash
  const storageKey = `banner-dismissed:${text}`;

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(storageKey) === "1");
    } catch {
      setDismissed(false);
    }
  }, [storageKey]);

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(storageKey, "1");
    } catch {
      /* storage may be unavailable */
    }
  };

  const Inner = (
    <span className="text-center text-meta tracking-ui">
      {text}
    </span>
  );

  return (
    <AnimatePresence initial={false}>
      {!dismissed && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden bg-paper text-ink"
          role="region"
          aria-label={t("ariaLabel")}
        >
          <div className="relative flex min-h-touch items-center justify-center px-14">
            {href ? (
              <Link
                href={href}
                className="underline underline-offset-[5px] transition-colors hover:text-accent"
              >
                {Inner}
              </Link>
            ) : (
              Inner
            )}
            <button
              type="button"
              onClick={dismiss}
              aria-label={t("closeLabel")}
              className="absolute end-page inline-flex h-11 w-11 items-center justify-center text-ink-soft transition-colors hover:text-accent"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
