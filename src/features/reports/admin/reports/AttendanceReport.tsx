"use client";

import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart3, TrendingUp, AlertTriangle } from "lucide-react";
import { ClassInfo, AttendanceRecord } from "@/types";
import { AttendanceSummary, DailyAttendance, attendanceChartConfig } from "./types";
import { SummaryCardSkeleton, ChartSkeleton } from "./SummaryComponents";

export function AttendanceReport() {
  const [recharts, setRecharts] = useState<typeof import("recharts") | null>(null);
  const [selectedClass, setSelectedClass] = useState<string>("all");

  useEffect(() => {
    import("recharts").then(setRecharts);
  }, []);

  const { data: classes = [] } = useQuery({
    queryKey: ["classes", "min"],
    queryFn: async () => {
      const res = await apiFetch("/api/classes?mode=min");
      if (!res.ok) return [];
      return (await res.json()) as ClassInfo[];
    },
  });

  const {
    data: records = [],
    isPending: loading,
    error,
  } = useQuery({
    queryKey: ["attendance", "report", selectedClass],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedClass !== "all") params.set("classId", selectedClass);
      params.set("limit", "1000"); // Server caps a page at 1000 — grab the full report window
      const res = await apiFetch(`/api/attendance?${params.toString()}`);
      if (!res.ok) throw new Error(`Failed to fetch attendance (${res.status})`);
      const data = await res.json();
      return (data.records || []) as AttendanceRecord[];
    },
  });

  const summary: AttendanceSummary = useMemo(() => {
    const present = records.filter((r) => r.status === "present").length;
    const absent = records.filter((r) => r.status === "absent").length;
    const total = records.length || 1;
    return {
      present,
      absent,
      total: records.length,
      presentPct: ((present / total) * 100).toFixed(1),
      absentPct: ((absent / total) * 100).toFixed(1),
    };
  }, [records]);

  const dailyData: DailyAttendance[] = useMemo(() => {
    const dateMap = new Map<
      string,
      { present: number; absent: number }
    >();
    for (const r of records) {
      const d = new Date(r.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      const entry = dateMap.get(d) || { present: 0, absent: 0 };
      if (r.status === "present") entry.present++;
      else if (r.status === "absent") entry.absent++;
      dateMap.set(d, entry);
    }
    return Array.from(dateMap.entries())
      .slice(-7)
      .map(([date, data]) => ({ date, ...data }));
  }, [records]);

  const summaryCards = [
    {
      label: "Total Records",
      value: summary.total.toLocaleString(),
      sub: selectedClass === "all" ? "All classes" : "Selected class",
      icon: <BarChart3 className="size-4.5 text-brand dark:text-blue-300" aria-hidden="true" />,
      iconBg: "bg-brand/10 dark:bg-brand/20",
      badgeClass: "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300",
      span: "col-span-2 lg:col-span-1",
    },
    {
      label: "Present",
      value: summary.present.toLocaleString(),
      sub: `${summary.presentPct}%`,
      icon: <TrendingUp className="size-4.5 text-brand dark:text-blue-300" aria-hidden="true" />,
      iconBg: "bg-brand/10 dark:bg-brand/20",
      badgeClass: "bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300",
      span: "",
    },
    {
      label: "Absent",
      value: summary.absent.toLocaleString(),
      sub: `${summary.absentPct}%`,
      icon: <AlertTriangle className="size-4.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />,
      iconBg: "bg-rose-50 dark:bg-rose-950/50",
      badgeClass: "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300",
      span: "",
    },
  ];

  if (error) {
    return (
      <Card className="py-0 rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/30 shadow-none">
        <CardContent className="p-6 text-center text-rose-600 dark:text-rose-400">
          <AlertTriangle className="size-8 mx-auto mb-2 opacity-60" aria-hidden="true" />
          <p className="text-sm font-semibold">Failed to load attendance report</p>
          <p className="text-xs mt-1">{error.message}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-2.5">
        <Select value={selectedClass} onValueChange={setSelectedClass}>
          <SelectTrigger className="flex-1 sm:flex-none sm:w-56 h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium shadow-2xs">
            <SelectValue placeholder="Select class" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}-{c.section}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="inline-flex items-center h-9 px-3.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-slate-600 dark:text-zinc-300 shadow-2xs shrink-0 tabular-nums">
          {records.length.toLocaleString()} records
        </span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {loading ? (
          <>
            <div className="col-span-2 lg:col-span-1"><SummaryCardSkeleton /></div>
            <SummaryCardSkeleton />
            <SummaryCardSkeleton />
          </>
        ) : (
          summaryCards.map((card) => (
            <Card
              key={card.label}
              className={`py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs ${card.span}`}
            >
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                      {card.label}
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-foreground mt-1 tabular-nums">
                      {card.value}
                    </p>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold mt-2 tabular-nums ${card.badgeClass}`}>
                      {card.sub}
                    </span>
                  </div>
                  <div className={`size-9 sm:size-10 rounded-full flex items-center justify-center shrink-0 ${card.iconBg}`}>
                    {card.icon}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Chart Card */}
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs overflow-hidden">
        <CardHeader className="p-4 sm:px-5 sm:py-4 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-sm sm:text-base font-semibold">
                Daily Attendance (Last 7 Days)
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Present and absent counts per day
              </CardDescription>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-brand" />
                Present
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-rose-500" />
                Absent
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-5">
          {loading || !recharts ? (
            <ChartSkeleton />
          ) : dailyData.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 sm:py-16 text-center">
              <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
                <BarChart3 className="size-6" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-foreground tracking-tight">
                No attendance data yet
              </h3>
              <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Attendance records from the last 7 days will appear here once marked. Try selecting another class.
              </p>
            </div>
          ) : (
            <ChartContainer
              config={attendanceChartConfig}
              className="h-[250px] sm:h-[300px] w-full"
            >
              {(() => {
                const { BarChart, Bar, XAxis, YAxis, CartesianGrid } = recharts;
                return (
                  <BarChart data={dailyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                    />
                    <YAxis tickLine={false} axisLine={false} fontSize={12} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="present"
                      fill="var(--color-present)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={28}
                    />
                    <Bar
                      dataKey="absent"
                      fill="var(--color-absent)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={28}
                    />
                  </BarChart>
                );
              })()}
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
