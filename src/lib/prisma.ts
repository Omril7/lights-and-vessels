import { PrismaClient } from "@prisma/client";
import { revalidateTag } from "next/cache";

/** Cache tag for everything the storefront reads from the catalog (see lib/catalog.ts). */
export const CATALOG_TAG = "catalog";

/** Models whose changes must refresh the cached storefront catalog. */
const CATALOG_MODELS = new Set([
  "Product",
  "ProductImage",
  "ProductCategory",
  "ProductTag",
  "ProductTagLink",
  "GalleryProject",
  "GalleryImage",
]);

const WRITES = new Set([
  "create",
  "createMany",
  "update",
  "updateMany",
  "upsert",
  "delete",
  "deleteMany",
]);

function createClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  }).$extends({
    query: {
      $allModels: {
        // Any write to a catalog table (admin edits, stock reserved at checkout,
        // stock released, items marked sold) clears the cached catalog, so no
        // handler can forget to. Writes inside transactions are covered too.
        async $allOperations({ model, operation, args, query }) {
          const result = await query(args);
          if (CATALOG_MODELS.has(model) && WRITES.has(operation)) {
            try {
              revalidateTag(CATALOG_TAG);
            } catch {
              /* outside a Next request (scripts): nothing cached to clear */
            }
          }
          return result;
        },
      },
    },
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createClient> | undefined;
};

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
