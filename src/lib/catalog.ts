import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma, CATALOG_TAG } from "@/lib/prisma";
import { PUBLIC_STATUSES, STORE_STATUSES } from "@/lib/product-status";

/**
 * Cached storefront reads. The database is a network round-trip away, and a
 * product page used to need four of them in a row; these results are kept
 * across requests and cleared by any catalog write (see lib/prisma.ts), so
 * most page views don't touch the database at all.
 *
 * unstable_cache stores JSON, so Date fields come back as strings —
 * reviveDates turns them back into Dates.
 */
const OPTIONS = { tags: [CATALOG_TAG], revalidate: 3600 };

function reviveDates<T extends { createdAt: Date; updatedAt?: Date }>(row: T): T {
  const out = { ...row, createdAt: new Date(row.createdAt) };
  if (row.updatedAt !== undefined) out.updatedAt = new Date(row.updatedAt);
  return out;
}

const storeCategories = unstable_cache(
  () => prisma.productCategory.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] }),
  ["store-categories"],
  OPTIONS
);

const storeProducts = unstable_cache(
  () =>
    prisma.product.findMany({
      where: { status: { in: STORE_STATUSES } },
      include: { images: { orderBy: { order: "asc" } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  ["store-products"],
  OPTIONS
);

const productBySlug = unstable_cache(
  (slug: string) =>
    prisma.product.findFirst({
      where: { slug, status: { in: PUBLIC_STATUSES } },
      include: {
        images: { orderBy: { order: "asc" } },
        tags: { include: { tag: true } },
        category: true,
      },
    }),
  ["product-by-slug"],
  OPTIONS
);

const galleryProjects = unstable_cache(
  () =>
    prisma.galleryProject.findMany({
      where: { published: true },
      include: { images: { orderBy: { order: "asc" }, take: 1 } },
    }),
  ["gallery-projects"],
  OPTIONS
);

const soldProducts = unstable_cache(
  () =>
    prisma.product.findMany({
      where: { status: "SOLD" },
      include: { images: { orderBy: { order: "asc" }, take: 1 } },
    }),
  ["sold-products"],
  OPTIONS
);

const galleryProjectBySlug = unstable_cache(
  (slug: string) =>
    prisma.galleryProject.findFirst({
      where: { slug, published: true },
      include: { images: { orderBy: { order: "asc" } } },
    }),
  ["gallery-project-by-slug"],
  OPTIONS
);

export const getStoreCategories = cache(async () =>
  (await storeCategories()).map(reviveDates)
);

export const getStoreProducts = cache(async () => (await storeProducts()).map(reviveDates));

/** cache(): generateMetadata and the page share one read per request. */
export const getProduct = cache(async (slug: string) => {
  const p = await productBySlug(slug);
  return p && reviveDates(p);
});

export const getGalleryProjects = cache(async () => (await galleryProjects()).map(reviveDates));

export const getSoldProducts = cache(async () => (await soldProducts()).map(reviveDates));

export const getGalleryProject = cache(async (slug: string) => {
  const p = await galleryProjectBySlug(slug);
  return p && reviveDates(p);
});
