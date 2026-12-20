"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function TeacherSkeleton() {
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Mobile Sticky Search Bar Skeleton */}
      <div className="sm:hidden -mx-2.5 px-2.5 py-2.5 border-b border-border/40">
        <Skeleton className="h-9 w-full rounded-full" />
      </div>

      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <Skeleton className="hidden sm:block h-9 w-full sm:max-w-sm rounded-full" />
        <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
          <Skeleton className="h-9 w-[68px] rounded-full shrink-0" />
          <div className="flex items-center gap-2 shrink-0">
            <Skeleton className="size-9 sm:w-20 sm:h-9 rounded-full" />
            <Skeleton className="h-9 w-28 sm:w-32 rounded-full" />
          </div>
        </div>
      </div>

      {/* Teacher Cards Grid Skeleton */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="py-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs">
            <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full shrink-0" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-28 rounded-full" />
                  <Skeleton className="h-3 w-40 max-w-full rounded-full" />
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Skeleton className="size-9 sm:size-8 rounded-full" />
                  <Skeleton className="size-9 sm:size-8 rounded-full" />
                </div>
              </div>

              <Skeleton className="h-6 w-32 rounded-full" />

              <div className="grid grid-cols-2 gap-3 sm:gap-4 border-t border-border pt-3">
                <div className="space-y-1.5">
                  <Skeleton className="h-2.5 w-16 rounded-full" />
                  <Skeleton className="h-4 w-14 rounded-full" />
                </div>
                <div className="space-y-1.5">
                  <Skeleton className="h-2.5 w-20 rounded-full" />
                  <Skeleton className="h-4 w-24 rounded-full" />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
