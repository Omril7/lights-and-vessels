import { Skeleton, LoadingLabel } from "@/components/ui/Skeleton";

const FRAMES = ["aspect-[3/4]", "aspect-[4/3]", "aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[4/3]"];

/** Gallery: the uneven photo grid. */
export default function GalleryLoading() {
  return (
    <div className="px-page pt-12">
      <LoadingLabel />
      <div className="grid grid-cols-1 items-start gap-x-4 gap-y-16 min-[560px]:grid-cols-2 min-[560px]:gap-y-[120px] min-[900px]:grid-cols-3">
        {FRAMES.map((f, i) => (
          <div key={i} className="flex flex-col gap-3">
            <Skeleton className={`${f} w-full`} />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
