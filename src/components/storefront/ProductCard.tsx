"use client";

import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { useTranslations, useLocale } from "next-intl";
import { cn, formatPrice, localize } from "@/lib/utils";
import type { ProductWithImages } from "@/types";
import { displayName, isComingSoon, isSoldOut } from "@/lib/product-status";

const SIZES = "(max-width: 899px) 50vw, 33vw";

/**
 * Store item: a 4:5 photo that swaps to the detail shot on hover / keyboard
 * focus, then a centred caption — name (serif), detail line, price or בקרוב.
 * The whole item links to the product page.
 */
export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductWithImages;
  priority?: boolean;
}) {
  const t = useTranslations("shop");
  const tHome = useTranslations("home");
  const locale = useLocale();

  const name = displayName(product, locale);
  const detail = localize(product, "materials", locale);
  const primary = product.images[0];
  const secondary = product.images[1];
  const comingSoon = isComingSoon(product);
  const soldOut = isSoldOut(product);

  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group flex flex-col gap-4 text-ink hover:text-ink focus-visible:outline-offset-4"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-hairline">
        {primary && (
          <Image
            src={primary.url}
            alt={localize(primary, "alt", locale) || name}
            fill
            priority={priority}
            sizes={SIZES}
            className={cn(
              "object-cover",
              secondary && "group-hover:opacity-0 group-focus-visible:opacity-0"
            )}
          />
        )}
        {secondary && (
          <Image
            src={secondary.url}
            alt=""
            aria-hidden
            fill
            sizes={SIZES}
            className="object-cover opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
          />
        )}
      </div>

      <span className="flex flex-col items-center gap-0.5 text-center">
        <span className="font-serif text-name font-normal">
          {name}
        </span>
        {detail && <span className="text-meta text-ink-soft">{detail}</span>}
        <span
          className={cn(
            "mt-0.5 font-serif text-price",
            (comingSoon || soldOut) && "text-ink-muted"
          )}
        >
          {comingSoon ? (
            t("comingSoon")
          ) : soldOut ? (
            t("soldOut")
          ) : product.price > 0 ? (
            formatPrice(product.price)
          ) : (
            tHome("priceTbd")
          )}
        </span>
      </span>
    </Link>
  );
}
