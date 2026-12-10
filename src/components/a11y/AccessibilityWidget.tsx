"use client";

import { Link } from "@/i18n/navigation";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "motion/react";
import {
  XMarkIcon,
  MinusIcon,
  PlusIcon,
  ArrowPathIcon,
  SunIcon,
  MoonIcon,
  SwatchIcon,
  LinkIcon,
  BookOpenIcon,
  CursorArrowRaysIcon,
  PauseIcon,
  Bars3BottomLeftIcon,
  LanguageIcon,
  EyeSlashIcon,
  H1Icon,
  FilmIcon,
  BoldIcon,
  ViewfinderCircleIcon,
  PaintBrushIcon,
  MinusSmallIcon,
} from "@heroicons/react/24/outline";

type Settings = {
  fontStep: number; // 0..3
  contrast: boolean;
  dark: boolean;
  grayscale: boolean;
  sepia: boolean;
  links: boolean;
  readable: boolean;
  cursor: boolean;
  noMotion: boolean;
  lineSpacing: boolean;
  letterSpacing: boolean;
  hideImages: boolean;
  underlineHeadings: boolean;
  pauseMedia: boolean;
  bold: boolean;
  focus: boolean;
  readingGuide: boolean;
};

const KEY = "a11y-settings";
/** Legacy key from when the button could be dragged — cleared on load. */
const LEGACY_POS_KEY = "a11y-pos";
const MAX_FONT = 3;
const GRID_COLS = 2;

const DEFAULTS: Settings = {
  fontStep: 0,
  contrast: false,
  dark: false,
  grayscale: false,
  sepia: false,
  links: false,
  readable: false,
  cursor: false,
  noMotion: false,
  lineSpacing: false,
  letterSpacing: false,
  hideImages: false,
  underlineHeadings: false,
  pauseMedia: false,
  bold: false,
  focus: false,
  readingGuide: false,
};

const CLASS_MAP: Record<Exclude<keyof Settings, "fontStep">, string> = {
  contrast: "a11y-contrast",
  dark: "a11y-dark",
  grayscale: "a11y-grayscale",
  sepia: "a11y-sepia",
  links: "a11y-links",
  readable: "a11y-readable",
  cursor: "a11y-cursor",
  noMotion: "a11y-no-motion",
  lineSpacing: "a11y-line-spacing",
  letterSpacing: "a11y-letter-spacing",
  hideImages: "a11y-hide-images",
  underlineHeadings: "a11y-underline-headings",
  pauseMedia: "a11y-pause-media",
  bold: "a11y-bold",
  focus: "a11y-focus",
  // readingGuide doesn't use a class — it renders a ruler element from JS
  readingGuide: "",
};

function AccessIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      <circle cx="12" cy="3.6" r="2.1" fill="currentColor" />
      <path
        d="M4 7.4c2.6 1.1 5.2 1.6 8 1.6s5.4-.5 8-1.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M12 8.4v6.1m0 0-2.7 6.8m2.7-6.8 2.7 6.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function applySettings(s: Settings) {
  const c = document.documentElement.classList;
  for (let i = 1; i <= MAX_FONT; i++) c.remove(`a11y-font-${i}`);
  if (s.fontStep > 0) c.add(`a11y-font-${s.fontStep}`);
  (Object.keys(CLASS_MAP) as Array<keyof typeof CLASS_MAP>).forEach((k) => {
    const cls = CLASS_MAP[k];
    if (cls) c.toggle(cls, s[k]);
  });

  if (s.pauseMedia) {
    document.querySelectorAll("video").forEach((v) => v.pause());
  }
}

type ToggleKey = Exclude<keyof Settings, "fontStep">;

/**
 * Palette modes are mutually exclusive — enabling one disables the others,
 * since two palette overrides would fight over the same CSS variables.
 */
const PALETTE_GROUP: readonly ToggleKey[] = [
  "contrast",
  "dark",
  "grayscale",
  "sepia",
];

function toggleKey(s: Settings, key: ToggleKey): Settings {
  const next = !s[key];
  const updated: Settings = { ...s, [key]: next };
  if (next && PALETTE_GROUP.includes(key)) {
    for (const other of PALETTE_GROUP) {
      if (other !== key) (updated as Record<ToggleKey, boolean>)[other] = false;
    }
  }
  return updated;
}

const TOGGLE_OPTIONS: ReadonlyArray<{
  key: ToggleKey;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "contrast", Icon: SunIcon },
  { key: "dark", Icon: MoonIcon },
  { key: "sepia", Icon: PaintBrushIcon },
  { key: "grayscale", Icon: SwatchIcon },
  { key: "links", Icon: LinkIcon },
  { key: "underlineHeadings", Icon: H1Icon },
  { key: "readable", Icon: BookOpenIcon },
  { key: "bold", Icon: BoldIcon },
  { key: "letterSpacing", Icon: LanguageIcon },
  { key: "lineSpacing", Icon: Bars3BottomLeftIcon },
  { key: "cursor", Icon: CursorArrowRaysIcon },
  { key: "focus", Icon: ViewfinderCircleIcon },
  { key: "readingGuide", Icon: MinusSmallIcon },
  { key: "noMotion", Icon: PauseIcon },
  { key: "pauseMedia", Icon: FilmIcon },
  { key: "hideImages", Icon: EyeSlashIcon },
];

/** Horizontal ruler that follows the cursor — helps focus a line of text. */
function ReadingGuide() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      el.style.top = `${e.clientY}px`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return <div ref={ref} className="a11y-reading-guide" aria-hidden />;
}

export function AccessibilityWidget() {
  const t = useTranslations("a11y");
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [focusIdx, setFocusIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // The button no longer moves — drop any position saved by the old drag feature.
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_POS_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const drawerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const toggleRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = { ...DEFAULTS, ...JSON.parse(raw) } as Settings;
        setSettings(parsed);
        applySettings(parsed);
      }
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  const update = useCallback((next: Settings) => {
    setSettings(next);
    applySettings(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  const reset = () => {
    update(DEFAULTS);
    setFocusIdx(0);
  };

  // Escape closes; lock body scroll while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // When drawer opens, move keyboard focus to the first toggle.
  useEffect(() => {
    if (open) {
      const t = setTimeout(() => toggleRefs.current[0]?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [open]);

  /** Arrow-key roving focus across the 2-col grid (RTL-aware). */
  const onGridKeyDown = (e: React.KeyboardEvent, i: number) => {
    const total = TOGGLE_OPTIONS.length;
    const move = (next: number) => {
      const wrapped = (next + total) % total;
      setFocusIdx(wrapped);
      toggleRefs.current[wrapped]?.focus();
      e.preventDefault();
    };
    switch (e.key) {
      // RTL: physical Right key = previous; Left = next
      case "ArrowRight":
        return move(i - 1);
      case "ArrowLeft":
        return move(i + 1);
      case "ArrowDown":
        return move(i + GRID_COLS);
      case "ArrowUp":
        return move(i - GRID_COLS);
      case "Home":
        return move(0);
      case "End":
        return move(total - 1);
    }
  };

  const activeCount =
    (settings.fontStep > 0 ? 1 : 0) +
    (Object.keys(CLASS_MAP) as ToggleKey[]).reduce(
      (n, k) => n + (settings[k] ? 1 : 0),
      0
    );
  const active = activeCount > 0;

  if (isAdmin) return null;

  return (
    <>
      {/* Fixed trigger — bottom-left (the WhatsApp button sits bottom-right) */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t("trigger")}
        className={`fixed bottom-4 left-4 z-[85] flex h-11 w-11 items-center justify-center border border-ink transition-colors hover:bg-ink hover:text-paper ${active ? "bg-ink text-paper" : "bg-paper text-ink"}`}
      >
        <AccessIcon className="h-5 w-5" />
        {/* No badge (design rule): the filled button says settings are on; the count is read out */}
        {active && <span className="sr-only"> ({activeCount})</span>}
      </button>

      {/* Reading guide overlay — outside the drawer so it shows everywhere */}
      {settings.readingGuide && <ReadingGuide />}

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-[88] bg-ink/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setOpen(false)}
            />

            <motion.div
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label={t("dialog")}
              initial={isMobile ? { y: "100%" } : { x: "-100%" }}
              animate={isMobile ? { y: 0 } : { x: 0 }}
              exit={isMobile ? { y: "100%" } : { x: "-100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={
                isMobile
                  ? "fixed inset-x-0 bottom-0 z-[90] flex max-h-[88vh] w-full flex-col border-t border-ink bg-paper"
                  : "fixed inset-y-0 left-0 z-[90] flex h-full w-[min(24rem,100vw)] flex-col bg-paper"
              }
            >
              <header className="flex items-center justify-between border-b border-ink px-5 py-4">
                <h2 className="flex items-center gap-2 font-serif text-name text-ink">
                  <AccessIcon className="h-5 w-5" />
                  {t("heading")}
                </h2>
                <button
                  onClick={() => setOpen(false)}
                  aria-label={t("close")}
                  className="flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-accent"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </header>

              <div className="flex-1 overflow-y-auto px-5 py-5">
                {/* Font size stepper */}
                <section className="mb-5">
                  <p className="mb-2 text-ui text-ink">
                    {t("fontSize")}
                  </p>
                  <div className="flex items-center justify-between border border-hairline p-1.5">
                    <button
                      onClick={() =>
                        update({
                          ...settings,
                          fontStep: Math.max(0, settings.fontStep - 1),
                        })
                      }
                      disabled={settings.fontStep <= 0}
                      aria-label={t("decreaseFontSize")}
                      className="flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-accent disabled:opacity-30"
                    >
                      <MinusIcon className="h-5 w-5" />
                    </button>
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2, 3].map((step) => (
                        <span
                          key={step}
                          className={`h-px w-5 transition-colors ${
                            step <= settings.fontStep ? "bg-ink" : "bg-hairline"
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      onClick={() =>
                        update({
                          ...settings,
                          fontStep: Math.min(MAX_FONT, settings.fontStep + 1),
                        })
                      }
                      disabled={settings.fontStep >= MAX_FONT}
                      aria-label={t("increaseFontSize")}
                      className="flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-accent disabled:opacity-30"
                    >
                      <PlusIcon className="h-5 w-5" />
                    </button>
                  </div>
                </section>

                <section>
                  <p className="mb-2 text-ui text-ink">
                    {t("displayAdjustments")}
                  </p>
                  <div
                    role="group"
                    aria-label={t("adjustmentsGroup")}
                    className="grid grid-cols-2 gap-2.5"
                  >
                    {TOGGLE_OPTIONS.map(({ key, Icon }, i) => {
                      const checked = settings[key] as boolean;
                      const isFocusTarget = i === focusIdx;
                      return (
                        <button
                          key={key}
                          ref={(el) => {
                            toggleRefs.current[i] = el;
                          }}
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          tabIndex={isFocusTarget ? 0 : -1}
                          onFocus={() => setFocusIdx(i)}
                          onKeyDown={(e) => onGridKeyDown(e, i)}
                          onClick={() =>
                            update(toggleKey(settings, key))
                          }
                          className={`group relative flex items-center gap-2 border px-2.5 py-3.5 text-start transition-all ${
                            checked
                              ? "border-ink bg-paper text-ink"
                              : "border-hairline bg-paper text-ink-soft hover:border-ink hover:text-ink"
                          }`}
                        >
                          <Icon
                            className={`h-5 w-5 shrink-0 transition-colors ${
                              checked ? "text-ink" : "text-ink-muted"
                            }`}
                          />
                          <span className="flex-1 truncate text-meta leading-tight">
                            {t(key)}
                          </span>
                          {checked && (
                            <span
                              aria-hidden
                              className="flex h-4 w-4 shrink-0 items-center justify-center bg-ink text-paper"
                            >
                              <svg
                                viewBox="0 0 12 12"
                                className="h-2.5 w-2.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M2.5 6.5l2.4 2.4L9.5 3.7" />
                              </svg>
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-meta text-ink-soft">
                    {t("keyboardTip")}
                  </p>
                </section>
              </div>

              <footer className="border-t border-hairline px-5 py-4">
                <button
                  onClick={reset}
                  disabled={!active}
                  className="flex min-h-12 w-full items-center justify-center gap-2 border border-ink text-ui text-ink transition-colors hover:bg-ink hover:text-paper disabled:opacity-40"
                >
                  <ArrowPathIcon className="h-4 w-4" />
                  {t("reset")}
                </button>
                <div className="mt-3 flex items-center justify-between text-meta text-ink-soft">
                  <Link
                    href="/legal/accessibility"
                    onClick={() => setOpen(false)}
                    className="underline-offset-2 transition hover:text-accent hover:underline"
                  >
                    {t("statement")}
                  </Link>
                  <span>{t("savedNote")}</span>
                </div>
              </footer>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
