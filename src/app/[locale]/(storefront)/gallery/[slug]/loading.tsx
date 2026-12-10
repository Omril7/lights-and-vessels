import { Skeleton, LoadingLabel } from "@/components/ui/Skeleton";

/** Gallery project: photos and the narrow text column. */
export default function GalleryProjectLoading() {
  return (
    <div className="flex flex-col gap-10 px-page pb-[120px] pt-8 min-[820px]:flex-row-reverse min-[820px]:items-start min-[820px]:gap-16">
      <LoadingLabel />
      <Skeleton className="aspect-[4/5] w-full min-w-0 flex-1" />
      <div className="flex flex-col gap-3 min-[820px]:w-[var(--pdp-info-width)] min-[820px]:shrink-0 min-[820px]:pt-6">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}
