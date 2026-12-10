import { Skeleton, LoadingLabel } from "@/components/ui/Skeleton";
import { CardGridSkeleton } from "@/components/storefront/PageSkeletons";

/** Home + Store: the hero, the tagline row, filters and the product grid. */
export default function HomeLoading() {
  return (
    <>
      <LoadingLabel />
      <div id="home-hero" className="aspect-video min-h-[320px] w-full bg-ink" />
      <div className="px-page">
        <div className="flex items-baseline justify-between gap-g-m border-b border-hairline pb-5 pt-4">
          <Skeleton className="h-8 w-72 max-w-[60%]" />
          <Skeleton className="h-3 w-48" />
        </div>
        <div className="flex gap-3 pb-8 pt-10">
          {["w-8", "w-10", "w-12", "w-12", "w-12"].map((w, i) => (
            <Skeleton key={i} className={`h-5 ${w}`} />
          ))}
        </div>
        <CardGridSkeleton count={6} />
      </div>
    </>
  );
}
