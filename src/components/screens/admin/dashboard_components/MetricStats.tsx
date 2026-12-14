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

  const metrics = [
    {
      label: "Fee Revenue",
      value: `₹${(data?.totalRevenue ?? 0).toLocaleString()}`,
      icon: <IndianRupee className="size-4" />,
      accent: true,
    },
    {
      label: "Total Parents",
      value: data?.totalParents ?? 0,
      icon: <Heart className="size-4" />,
      accent: false,
    },
    {
      label: "Total Classes",
      value: data?.totalClasses ?? 0,
      icon: <School className="size-4" />,
      accent: false,
    },
    {
      label: "Total Staff",
      value: data?.totalStaff ?? 0,
      icon: <Briefcase className="size-4" />,
      accent: false,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
      {metrics.map((m) => (
        <Card key={m.label} className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
          <CardContent className="p-3.5 sm:p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">
                {m.label}
              </p>
              <span
                className={`size-7 sm:size-8 rounded-lg flex items-center justify-center shrink-0 ${
                  m.accent
                    ? "bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300"
                    : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                }`}
              >
                {m.icon}
              </span>
            </div>
            <p className="text-lg sm:text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {m.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
