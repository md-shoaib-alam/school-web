import { Skeleton } from "@/components/ui/skeleton";

export function MonthlyTrendSkeleton() {
  return (
    <div role="status" aria-label="Loading monthly trend" className="flex flex-1 flex-col gap-5">
      <Skeleton className="h-10 w-36" />
      <Skeleton className="min-h-48 flex-1" />
      <div className="grid grid-cols-2 gap-5">
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
      </div>
    </div>
  );
}
