import { redirect } from "next/navigation";
import { localePath } from "@/lib/seo";

/** The store lives on Home now (#shop). Keep old /shop links working. */
export default function ShopRedirect({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { category?: string };
}) {
  const query = searchParams.category
    ? `?category=${encodeURIComponent(searchParams.category)}`
    : "";
  redirect(`${localePath(params.locale, "/")}${query}#shop`);
}
