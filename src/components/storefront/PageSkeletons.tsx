import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Building blocks for the storefront loading.tsx files — each mirrors the
 * real component's layout and spacing so the page doesn't jump when it loads.
 */

/** One store item: 4:5 photo, centred name / detail / price. */
export function CardSkeleton({ i = 0 }: { i?: number }) {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="aspect-[4/5] w-full" />
      <div className="flex flex-col items-center gap-1.5">
        <Skeleton className={i % 2 ? "h-5 w-28" : "h-5 w-36"} />
        <Skeleton className={i % 3 === 1 ? "h-3 w-40" : "h-3 w-28"} />
        <Skeleton className="h-4 w-12" />
      </div>
    </div>
  );
}

/** The store grid: 3 columns, 2 below 900px. */
export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-12 min-[560px]:gap-x-8 min-[560px]:gap-y-[72px] min-[900px]:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} i={i} />
      ))}
    </div>
  );
}

/** Paragraph placeholder: n lines, the last one shorter. */
export function LinesSkeleton({ lines = 3, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`flex flex-col gap-2.5 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={i === lines - 1 ? "h-3.5 w-2/3" : "h-3.5 w-full"} />
      ))}
    </div>
  );
}
