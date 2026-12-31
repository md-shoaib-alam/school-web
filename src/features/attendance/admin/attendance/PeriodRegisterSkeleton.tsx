import { Skeleton } from "@/components/ui/skeleton";

export function PeriodRegisterSkeleton() {
  return (
    <div role="status" aria-label="Loading period register" className="min-w-0 space-y-4">
      <div className="flex justify-between gap-2"><Skeleton className="h-9 w-24" /><Skeleton className="h-9 w-40" /></div>
      <Skeleton className="h-28 w-full rounded-2xl" />
      <div className="space-y-2 rounded-2xl border p-3">
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-11 w-full" />)}
      </div>
    </div>
  );
}
