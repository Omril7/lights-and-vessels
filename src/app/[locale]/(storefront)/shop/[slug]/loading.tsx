import { Skeleton, LoadingLabel } from "@/components/ui/Skeleton";

/** Product: large photos, the 400px info column with the buy bar and accordion. */
export default function ProductLoading() {
  return (
    <div className="flex flex-col gap-10 px-page pb-[120px] pt-8 min-[820px]:flex-row-reverse min-[820px]:items-start min-[820px]:gap-16">
      <LoadingLabel />
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <Skeleton className="aspect-[4/5] w-full" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="aspect-[4/5] w-full" />
          <Skeleton className="aspect-[4/5] w-full" />
        </div>
      </div>
      <div className="flex flex-col gap-7 min-[820px]:w-[var(--pdp-info-width)] min-[820px]:shrink-0 min-[820px]:pt-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="h-4 w-4/5" />
        <div className="min-h-btn w-full bg-ink/10" />
        <div className="border-t border-ink">
          {[0, 1, 2, 3].map((r) => (
            <div key={r} className="flex min-h-btn items-center border-b border-hairline">
              <Skeleton className={r % 2 ? "h-4 w-24" : "h-4 w-16"} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
