"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Heart, School, IndianRupee, Briefcase } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface MetricStatsProps {
  isLoading: boolean;
  data?: {
    totalParents: number;
    totalClasses: number;
    totalRevenue: number;
    totalStaff: number;
  };
}

function StatCardSkeleton() {
  return (
    <Skeleton className="h-20 sm:h-24 rounded-2xl" />
  );
}

export function MetricStats({ isLoading, data }: MetricStatsProps) {
  if (isLoading && !data) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 shadow-2xs hover:shadow-sm transition-shadow">
        <CardContent className="p-3.5 sm:p-5">
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <div className="size-9 sm:size-11 rounded-xl sm:rounded-2xl bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
              <IndianRupee className="size-4 sm:size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">Fee Revenue</p>
              <p className="text-lg sm:text-2xl font-bold tracking-tight tabular-nums truncate">₹{(data?.totalRevenue ?? 0).toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 shadow-2xs hover:shadow-sm transition-shadow">
        <CardContent className="p-3.5 sm:p-5">
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <div className="size-9 sm:size-11 rounded-xl sm:rounded-2xl bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Heart className="size-4 sm:size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">Total Parents</p>
              <p className="text-lg sm:text-2xl font-bold tracking-tight tabular-nums">{data?.totalParents ?? 0}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 shadow-2xs hover:shadow-sm transition-shadow">
        <CardContent className="p-3.5 sm:p-5">
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <div className="size-9 sm:size-11 rounded-xl sm:rounded-2xl bg-cyan-50 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
              <School className="size-4 sm:size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">Total Classes</p>
              <p className="text-lg sm:text-2xl font-bold tracking-tight tabular-nums">{data?.totalClasses ?? 0}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 shadow-2xs hover:shadow-sm transition-shadow">
        <CardContent className="p-3.5 sm:p-5">
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <div className="size-9 sm:size-11 rounded-xl sm:rounded-2xl bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
              <Briefcase className="size-4 sm:size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">Total Staff</p>
              <p className="text-lg sm:text-2xl font-bold tracking-tight tabular-nums">{data?.totalStaff ?? 0}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
