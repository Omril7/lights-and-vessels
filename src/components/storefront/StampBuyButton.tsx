"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { displayName, isBuyable, isComingSoon } from "@/lib/product-status";
import type { ProductWithImages } from "@/types";

/**
 * The add-to-cart bar — the handoff's full-width ink bar, carrying the old
 * rubber stamp's idea:
 *
 * - Like the stamp, it's a block in compartments: the action, a thin rule,
 *   and the studio mark at the end (no piece number, no rough ink edge).
 * - Pressing it is a stamp press: a short push down. What's left behind is
 *   the impression — the bar turns from solid ink to an ink outline on white,
 *   and the label becomes `נוסף לעגלה`. The header count updates; no popup.
 * - Pressed again, it opens the cart.
 * - Coming soon / sold: grey and not clickable.
 */
export function StampBuyButton({ product }: { product: ProductWithImages }) {
  const t = useTranslations("product");
  const locale = useLocale();
  const items = useCart((s) => s.items);
  const addItem = useCart((s) => s.addItem);
  const openCart = useCart((s) => s.openCart);
  const [inCart, setInCart] = useState(false);
  const [pressed, setPressed] = useState(false);

  // The cart is persisted client-side — read it after mount (no hydration mismatch).
  useEffect(() => {
    setInCart(items.some((i) => i.productId === product.id));
  }, [items, product.id]);

  const buyable = isBuyable(product);
  const comingSoon = isComingSoon(product);

  const label = comingSoon
    ? t("comingSoon")
    : !buyable
      ? t("soldOut")
      : inCart
        ? t("added")
        : t("addToCart");

  const onClick = () => {
    if (!buyable) return;
    if (inCart) {
      openCart();
      return;
    }
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: displayName(product, locale),
        price: product.price,
        image: product.images[0]?.url ?? "",
        stockCount: product.stockCount,
      },
      1,
      false
    );
    setPressed(true);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!buyable}
      onAnimationEnd={() => setPressed(false)}
      className={cn(
        "flex min-h-btn w-full items-stretch border text-body font-normal tracking-ui transition-colors duration-300",
        !buyable
          ? "cursor-not-allowed border-hairline bg-transparent text-ink-muted"
          : inCart
            ? "border-ink bg-paper text-ink hover:text-accent"
            : "border-ink bg-ink text-paper hover:bg-ink/90",
        pressed && "motion-safe:animate-stamp"
      )}
    >
      <span className="flex flex-1 items-center justify-center px-4">
        {label}
        {inCart && buyable && <span className="sr-only"> — {t("viewCart")}</span>}
      </span>
      <span
        aria-hidden
        className={cn(
          "flex w-16 shrink-0 items-center justify-center border-s",
          !buyable ? "border-hairline" : inCart ? "border-ink" : "border-paper/25"
        )}
      >
        <span className="stamp-logo h-[22px] w-9" />
      </span>
    </button>
  );
}
