"use client";

import Image from "next/image";
import { Link, usePathname } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useCart, cartCount } from "@/lib/cart";
import { cn } from "@/lib/utils";

/**
 * The shared three-part header: menu · logo · cart / EN, 88px, no line under it.
 * On Home it sits over the hero photo (white text, white logo at 64px);
 * everywhere else it's ink on white with the ink logo at 48px.
 * Below 820px the menu folds into a button and the logo stays centred.
 */
export function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const items = useCart((s) => s.items);
  const openCart = useCart((s) => s.openCart);
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);

  const onHero = pathname === "/";
  const otherLocale = locale === "he" ? "en" : "he";

  // The store lives on Home (#shop); product pages count as the store too.
  const links = [
    { href: "/#shop", label: t("shop"), active: pathname === "/" || pathname.startsWith("/shop") },
    { href: "/gallery", label: t("gallery"), active: pathname.startsWith("/gallery") },
    { href: "/about", label: t("about"), active: pathname.startsWith("/about") },
  ];

  // Cart is persisted client-side — read it after mount to avoid a hydration mismatch.
  useEffect(() => setCount(cartCount(items)), [items]);
  useEffect(() => setOpen(false), [pathname]);

  const tone = onHero ? "text-on-photo" : "text-ink";
  // On the hero the text sits 8px from the top of its 44px target (as drawn),
  // level with the top of the 64px logo; elsewhere it's centred in the 88px row.
  const linkCls = cn(
    "flex min-h-touch transition-colors hover:text-accent",
    onHero ? "on-photo-focus items-start pt-2" : "items-center",
    tone
  );

  const menu = links.map((l) => (
    <Link
      key={l.href}
      href={l.href}
      aria-current={l.active ? "page" : undefined}
      className={cn(linkCls, l.active && "underline underline-offset-[5px]")}
    >
      {l.label}
    </Link>
  ));

  const end = (
    <div className={cn("flex gap-2.5 justify-self-end", onHero ? "items-start" : "items-center", tone)}>
      <button type="button" onClick={openCart} className={linkCls}>
        {t("cart", { count })}
      </button>
      <span aria-hidden className={onHero ? "pt-2" : undefined}>
        /
      </span>
      <Link
        href={pathname}
        locale={otherLocale}
        lang={otherLocale}
        dir={otherLocale === "en" ? "ltr" : "rtl"}
        className={linkCls}
      >
        {otherLocale === "en" ? "EN" : "עב"}
      </Link>
    </div>
  );

  return (
    <header
      className={cn(
        "z-40 text-ui font-light",
        onHero ? "absolute inset-x-0 top-0 px-page-home pt-g-m" : "relative px-page"
      )}
    >
      <div
        className={cn(
          "grid grid-cols-[1fr_auto_1fr] gap-4",
          onHero ? "items-start" : "h-header items-center"
        )}
      >
        {/* Start: menu (desktop) / menu button (mobile) */}
        <nav aria-label={t("mainNav")} className="justify-self-start">
          <div className="hidden gap-[22px] min-[820px]:flex">{menu}</div>
          <button
            type="button"
            className={cn(linkCls, "min-[820px]:hidden")}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {t("menu")}
          </button>
        </nav>

        <Link href="/" aria-label={t("home")} className={cn("flex justify-self-center", onHero && "on-photo-focus")}>
          <Image
            src={onHero ? "/logo-white.png" : "/logo-ink.png"}
            alt={t("logoAlt")}
            width={505}
            height={312}
            priority
            className={cn(
              "block w-auto",
              onHero ? "h-[48px] min-[820px]:h-[var(--logo-h-hero)]" : "h-[40px] min-[820px]:h-[var(--logo-h)]"
            )}
          />
        </Link>

        {end}
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="flex flex-col pb-g-m pt-2 min-[820px]:hidden"
        >
          {menu}
        </div>
      )}
    </header>
  );
}
