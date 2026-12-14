"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { GraduationCap, Users, Activity, Calendar } from "lucide-react";

interface WelcomeBannerProps {
  userName: string;
  tenantName: string;
  tenantLogo?: string;
  isLoading: boolean;
  summaryData?: {
    totalStudents: number;
    totalTeachers: number;
    attendanceRate: number;
    upcomingEvents: number;
  };
}

export function WelcomeBanner({
  isLoading,
  summaryData
}: WelcomeBannerProps) {
  const items = [
    {
      label: "Total Students",
      value: summaryData?.totalStudents ?? 0,
      icon: <GraduationCap className="size-4" />,
    },
    {
      label: "Total Teachers",
      value: summaryData?.totalTeachers ?? 0,
      icon: <Users className="size-4" />,
    },
    {
      label: "Attendance Rate",
      value: `${Number(summaryData?.attendanceRate ?? 0).toFixed(2).replace(/\.00$/, "")}%`,
      icon: <Activity className="size-4" />,
    },
    {
      label: "Upcoming Events",
      value: summaryData?.upcomingEvents ?? 0,
      icon: <Calendar className="size-4" />,
    },
  ];

  if (isLoading && !summaryData) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={`welcome-skel-${i}`} className="h-20 sm:h-24 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 sm:p-5 shadow-2xs flex flex-col justify-between gap-2 min-w-0"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">
              {item.label}
            </span>
            <span className="size-7 sm:size-8 rounded-lg bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
              {item.icon}
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-bold tracking-tight text-foreground tabular-nums">
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
