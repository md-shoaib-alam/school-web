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
  tenantName,
  isLoading,
  summaryData
}: WelcomeBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-600 via-cyan-600 to-teal-700 p-4 sm:p-6 text-white shadow-lg">
      <div className="absolute top-0 right-0 size-72 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-1/3 size-48 bg-white/5 rounded-full translate-y-1/2" />
      <div className="relative z-10">
        <div className="mb-3">
          <h2 className="text-lg sm:text-2xl font-semibold tracking-tight truncate" suppressHydrationWarning>
            {tenantName || "the school"}
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mt-3 sm:mt-4">
          {isLoading && !summaryData ? (
            <>
              {[...Array(4)].map((_, i) => (
                <div key={`welcome-skel-${i}`} className="bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2.5 sm:px-4 sm:py-3">
                  <Skeleton className="h-3 w-20 bg-white/20" />
                  <Skeleton className="h-6 sm:h-7 w-12 bg-white/20 mt-1" />
                </div>
              ))}
            </>
          ) : (
            <>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 min-w-0">
                <p className="text-teal-100 text-[11px] sm:text-xs font-medium truncate">Total Students</p>
                <p className="text-xl sm:text-2xl font-bold flex items-center gap-1.5 mt-0.5 tabular-nums">
                  <GraduationCap className="size-4 sm:size-5 text-teal-200 shrink-0" />
                  {summaryData?.totalStudents ?? 0}
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 min-w-0">
                <p className="text-teal-100 text-[11px] sm:text-xs font-medium truncate">Total Teachers</p>
                <p className="text-xl sm:text-2xl font-bold flex items-center gap-1.5 mt-0.5 tabular-nums">
                  <Users className="size-4 sm:size-5 text-teal-200 shrink-0" />
                  {summaryData?.totalTeachers ?? 0}
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 min-w-0">
                <p className="text-teal-100 text-[11px] sm:text-xs font-medium truncate">Attendance Rate</p>
                <p className="text-xl sm:text-2xl font-bold flex items-center gap-1.5 mt-0.5 tabular-nums">
                  <Activity className="size-4 sm:size-5 text-teal-200 shrink-0" />
                  {Number(summaryData?.attendanceRate ?? 0).toFixed(2).replace(/\.00$/, "")}%
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 min-w-0">
                <p className="text-teal-100 text-[11px] sm:text-xs font-medium truncate">Upcoming Events</p>
                <p className="text-xl sm:text-2xl font-bold flex items-center gap-1.5 mt-0.5 tabular-nums">
                  <Calendar className="size-4 sm:size-5 text-teal-200 shrink-0" />
                  {summaryData?.upcomingEvents ?? 0}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
