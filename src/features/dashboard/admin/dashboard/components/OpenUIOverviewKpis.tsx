"use client";

import React, { useMemo } from "react";
import { useTheme } from "next-themes";
import { Renderer } from "@openuidev/react-lang";
import {
  library as dashboardLibrary,
  ThemeProvider as DashboardThemeProvider,
} from "@openuidev/dashboard-library";
import { Skeleton } from "@/components/ui/skeleton";

interface OpenUIOverviewKpisProps {
  isLoading: boolean;
  dashboardData: any;
}

export function OpenUIOverviewKpis({ isLoading, dashboardData }: OpenUIOverviewKpisProps) {
  const { resolvedTheme } = useTheme();
  const themeMode = resolvedTheme === "dark" ? "dark" : "light";

  const program = useMemo(() => {
    const totalStudents = Number(dashboardData?.totalStudents ?? 0);
    const maleStudents = Number(dashboardData?.maleStudents ?? 0);
    const femaleStudents = Number(dashboardData?.femaleStudents ?? 0);
    const totalTeachers = Number(dashboardData?.totalTeachers ?? 0);
    const attendanceRate = Math.round(Number(dashboardData?.attendanceRate ?? 0));
    const upcomingEvents = Number(dashboardData?.upcomingEvents ?? 0);
    const totalRevenue = Number(dashboardData?.totalRevenue ?? 0);
    const totalParents = Number(dashboardData?.totalParents ?? 0);
    const totalClasses = Number(dashboardData?.totalClasses ?? 0);
    const totalStaff = Number(dashboardData?.totalStaff ?? 0);

    const hasGenderSplit = maleStudents > 0 || femaleStudents > 0;
    const studentChart = hasGenderSplit
      ? `Split(["Boys", "Girls"], [${maleStudents}, ${femaleStudents}])`
      : "null";

    return [
      `root = Dashboard([primary])`,
      `primary = Section("", [row1, row2])`,
      `row1 = Kpis([kStudents, kTeachers, kAttendance, kEvents])`,
      `kStudents = Kpi("Total Students", ${totalStudents}, {type: "number"}, null, "up", ${hasGenderSplit ? "null" : '"Enrolled students"'}, ${studentChart}, "info")`,
      `kTeachers = Kpi("Total Teachers", ${totalTeachers}, {type: "number"}, null, "up", "Active faculty", null, "neutral")`,
      `kAttendance = Kpi("Attendance Rate", ${attendanceRate}, {type: "percent", decimals: 0, scale: 100}, null, "up", null, Progress(100), ${attendanceRate >= 85 ? '"good"' : attendanceRate >= 70 ? '"warning"' : '"bad"'})`,
      `kEvents = Kpi("Upcoming Events", ${upcomingEvents}, {type: "number"}, null, "neutral", "This month", null, "info")`,
      `row2 = Kpis([kRevenue, kParents, kClasses, kStaff])`,
      `kRevenue = Kpi("Fee Revenue", ${totalRevenue}, {type: "currency", currency: "INR"}, null, "up", "Collected this month", null, "good")`,
      `kParents = Kpi("Total Parents", ${totalParents}, {type: "number"}, null, "up", "Registered guardians", null, "neutral")`,
      `kClasses = Kpi("Total Classes", ${totalClasses}, {type: "number"}, null, "neutral", "Active sections", null, "neutral")`,
      `kStaff = Kpi("Total Staff", ${totalStaff}, {type: "number"}, null, "up", "Non-teaching staff", null, "neutral")`,
    ].join("\n");
  }, [dashboardData]);

  if (isLoading && !dashboardData) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={`kpi-p-${i}`} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={`kpi-s-${i}`} className="h-24 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="openui-overview-flush block w-full min-w-0 mb-6">
      <DashboardThemeProvider mode={themeMode}>
        <Renderer response={program} library={dashboardLibrary} isStreaming={false} />
      </DashboardThemeProvider>
    </div>
  );
}
