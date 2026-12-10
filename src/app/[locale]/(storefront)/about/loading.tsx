import { Skeleton, LoadingLabel } from "@/components/ui/Skeleton";
import { LinesSkeleton } from "@/components/storefront/PageSkeletons";

/** About: the square photo and the text block of the same width. */
export default function AboutLoading() {
  return (
    <div className="flex flex-col items-center px-page pt-g-l">
      <LoadingLabel />
      <Skeleton className="aspect-square w-full min-[820px]:w-[var(--about-photo-width)]" />
      <LinesSkeleton lines={7} className="mt-g-m w-full min-[820px]:w-[var(--about-photo-width)]" />
    </div>
  );
}
