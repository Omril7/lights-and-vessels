"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ProductCard } from "@/components/storefront/ProductCard";
import { cn } from "@/lib/utils";
import type { ProductWithImages } from "@/types";

type Category = { id: string; slug: string; name: string };

/**
 * The store on Home (#shop): category filters, then the product grid.
 * Filtering happens on the page with no reload; the URL keeps ?category=
 * so a filtered view can still be shared.
 */
export function ShopGrid({
  products,
  categories,
  initialCategory,
}: {
  products: ProductWithImages[];
  categories: Category[];
  initialCategory: string | null;
}) {
  const t = useTranslations("shop");
  const [active, setActive] = useState<string | null>(initialCategory);

  const activeId = categories.find((c) => c.slug === active)?.id;
  const shown = active ? products.filter((p) => p.categoryId === activeId) : products;

  const choose = (slug: string | null) => {
    setActive(slug);
    const url = new URL(window.location.href);
    if (slug) url.searchParams.set("category", slug);
    else url.searchParams.delete("category");
    window.history.replaceState(window.history.state, "", url);
  };

  const filters = [{ slug: null as string | null, name: t("all") }, ...categories];

  return (
    <section id="shop" aria-labelledby="shop-heading" className="scroll-mt-4 pt-10">
      <h2 id="shop-heading" className="sr-only">
        {t("title")}
      </h2>

      <div role="group" aria-label={t("filterLabel")} className="flex flex-wrap gap-x-1.5 gap-y-1">
        {filters.map((f) => {
          const on = f.slug === active;
          return (
            <button
              key={f.slug ?? "all"}
              type="button"
              aria-pressed={on}
              onClick={() => choose(f.slug)}
              className={cn(
                "min-h-touch px-1.5 text-body font-light underline-offset-[6px] transition-colors hover:text-accent",
                on ? "text-accent underline" : "text-ink"
              )}
            >
              {f.name}
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="py-g-l text-center text-body text-ink-soft">{t("emptyCategory")}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 pt-8 min-[560px]:gap-x-8 min-[560px]:gap-y-[72px] min-[900px]:grid-cols-3">
          {shown.map((p, i) => (
            <li key={p.id}>
              <ProductCard product={p} priority={i < 3} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
