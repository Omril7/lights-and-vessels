"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { ProductImage } from "@prisma/client";
import { localize } from "@/lib/utils";
import { ImageLightbox } from "@/components/storefront/ImageLightbox";

/**
 * Product photos: one large 4:5 photo, then the rest two to a row (also 4:5,
 * 16px gap). The count varies per product. Clicking a photo opens it
 * full-screen with zoom.
 */
export function ProductStage({ images, name }: { images: ProductImage[]; name: string }) {
  const t = useTranslations("product");
  const locale = useLocale();
  const [index, setIndex] = useState<number | null>(null);
  const openerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const altFor = (img: ProductImage) => localize(img, "alt", locale) || name;

  if (images.length === 0) return <div className="aspect-[4/5] w-full bg-hairline" />;

  const [first, ...rest] = images;

  const photo = (img: ProductImage, i: number, sizes: string, frame = "w-full") => (
    <button
      key={img.id}
      ref={(el) => {
        openerRefs.current[i] = el;
      }}
      type="button"
      onClick={() => setIndex(i)}
      aria-label={`${t("openLightbox")} — ${altFor(img)}`}
      className={`relative block aspect-[4/5] cursor-zoom-in overflow-hidden bg-hairline ${frame}`}
    >
      <Image
        src={img.url}
        alt={altFor(img)}
        fill
        priority={i === 0}
        quality={90}
        sizes={sizes}
        className="object-cover"
      />
    </button>
  );

  return (
    <section aria-label={t("photos")} className="flex flex-col gap-4">
      {/* Never taller than the screen: width is capped at 4/5 of the viewport height. */}
      {photo(first, 0, "(max-width: 819px) 100vw, 66vw", "mx-auto w-full max-w-[calc((100svh_-_4rem)*0.8)]")}
      {rest.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          {rest.map((img, i) => photo(img, i + 1, "(max-width: 819px) 50vw, 33vw"))}
        </div>
      )}

      {index != null && (
        <ImageLightbox
          images={images.map((img) => ({ url: img.url, alt: altFor(img) }))}
          index={index}
          onIndex={setIndex}
          onClose={() => {
            const opener = openerRefs.current[index];
            setIndex(null);
            opener?.focus();
          }}
        />
      )}
    </section>
  );
}
