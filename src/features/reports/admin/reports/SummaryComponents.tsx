"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function SummaryCardSkeleton() {
  return (
    <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2 flex-1">
            <Skeleton className="h-3 w-20 rounded-full" />
            <Skeleton className="h-7 w-24 rounded-full" />
            <Skeleton className="h-3 w-16 rounded-full" />
          </div>
          <Skeleton className="size-10 rounded-full shrink-0" />
        </div>
      </CardContent>
    </Card>
  );
}

// react-doctor-disable-next-line react-doctor/no-multi-comp
export function ChartSkeleton() {
  return <Skeleton className="h-[250px] sm:h-[300px] w-full rounded-xl" />;
}

// react-doctor-disable-next-line react-doctor/no-multi-comp
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="p-4 space-y-2.5">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={`skeleton-${i}`} className="h-12 w-full rounded-xl" />
      ))}
    </div>
  );
}
