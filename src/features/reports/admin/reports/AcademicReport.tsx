"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart3, GraduationCap } from "lucide-react";
import { SubjectAverage, gradeChartConfig } from "./types";
import { ChartSkeleton, TableSkeleton } from "./SummaryComponents";

export function AcademicReport() {
  const [recharts, setRecharts] = useState<typeof import("recharts") | null>(null);
  const [gradeDistribution, setGradeDistribution] = useState<{ grade: string; count: number }[]>([]);
  const [subjectAverages, setSubjectAverages] = useState<SubjectAverage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    import("recharts").then(setRecharts);
  }, []);

  useEffect(() => {
    async function fetchReport() {
      try {
        const res = await apiFetch("/api/reports/academics");
        if (!res.ok) throw new Error("Failed to fetch academic report");
        const data = await res.json();
        setGradeDistribution(data.gradeDistribution);
        setSubjectAverages(data.subjectAverages);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchReport();
  }, []);

  const totalGraded = gradeDistribution.reduce((sum, g) => sum + g.count, 0);
  const topSubject =
    subjectAverages.length > 0
      ? subjectAverages.reduce((best, cur) =>
          cur.averageMarks / (cur.maxMarks || 1) > best.averageMarks / (best.maxMarks || 1) ? cur : best
        )
      : null;

  const getPerformanceColor = (avg: number, max: number) => {
    const pct = max > 0 ? (avg / max) * 100 : 0;
    if (pct >= 80) return "text-[#0D9488] dark:text-teal-300";
    if (pct >= 60) return "text-amber-600 dark:text-amber-400";
    return "text-rose-600 dark:text-rose-400";
  };

  const getPerformanceBar = (avg: number, max: number) => {
    const pct = max > 0 ? (avg / max) * 100 : 0;
    if (pct >= 80) return "bg-[#0D9488]";
    if (pct >= 60) return "bg-amber-500";
    return "bg-rose-500";
  };

  const getPerformanceBadge = (avg: number, max: number) => {
    const pct = max > 0 ? (avg / max) * 100 : 0;
    if (pct >= 80)
      return "bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 border-[#0D9488]/20";
    if (pct >= 60)
      return "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60";
    return "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60";
  };

  if (error) {
    return (
      <Card className="py-0 rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/30 shadow-none">
        <CardContent className="p-6 text-center text-rose-600 dark:text-rose-400">
          <GraduationCap className="size-8 mx-auto mb-2 opacity-60" aria-hidden="true" />
          <p className="text-sm font-semibold">Failed to load academic report</p>
          <p className="text-xs mt-1">{error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs">
          <CardContent className="p-4 sm:p-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Subjects</p>
              <p className="text-xl sm:text-2xl font-bold mt-1 tabular-nums">{loading ? "—" : subjectAverages.length}</p>
            </div>
            <div className="size-9 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
              <GraduationCap className="size-4.5" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>
        <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs">
          <CardContent className="p-4 sm:p-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Total Graded</p>
              <p className="text-xl sm:text-2xl font-bold mt-1 tabular-nums">{loading ? "—" : totalGraded.toLocaleString()}</p>
            </div>
            <div className="size-9 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
              <BarChart3 className="size-4.5" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-2 lg:col-span-1 py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs">
          <CardContent className="p-4 sm:p-5 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Top Subject</p>
              <p className="text-base sm:text-lg font-bold mt-1 truncate">{loading ? "—" : topSubject?.subject || "—"}</p>
              {!loading && topSubject && (
                <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                  Avg {topSubject.averageMarks} / {topSubject.maxMarks}
                </p>
              )}
            </div>
            <Badge className="rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 border border-[#0D9488]/20 text-[11px] font-semibold shadow-none shrink-0">
              {topSubject?.highestGrade || "—"}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Grade Distribution */}
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs overflow-hidden">
        <CardHeader className="p-4 sm:px-5 sm:py-4 border-b border-slate-100 dark:border-zinc-800">
          <CardTitle className="text-sm sm:text-base font-semibold">Grade Distribution</CardTitle>
          <CardDescription className="text-xs mt-0.5">
            Number of students by grade across all subjects
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-5">
          {loading || !recharts ? (
            <ChartSkeleton />
          ) : subjectAverages.length === 0 ? (
            <div className="text-center py-10 sm:py-12 text-muted-foreground">
              <div className="size-11 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center mx-auto mb-3">
                <GraduationCap className="size-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium text-foreground">No grade data available</p>
            </div>
          ) : (
            <ChartContainer
              config={gradeChartConfig}
              className="h-[250px] sm:h-[300px] w-full"
            >
              {(() => {
                const { BarChart, Bar, XAxis, YAxis, CartesianGrid } = recharts;
                return (
                  <BarChart data={gradeDistribution}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="grade"
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                      allowDecimals={false}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="count"
                      fill="var(--color-count)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={48}
                    />
                  </BarChart>
                );
              })()}
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Subject-wise Performance */}
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs overflow-hidden">
        <CardHeader className="p-4 sm:px-5 sm:py-4 border-b border-slate-100 dark:border-zinc-800">
          <CardTitle className="text-sm sm:text-base font-semibold">
            Subject-wise Average Performance
          </CardTitle>
          <CardDescription className="text-xs mt-0.5">
            Average marks, student count, and highest grade per subject
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <TableSkeleton rows={6} />
          ) : subjectAverages.length === 0 ? (
            <div className="text-center py-10 sm:py-12 text-muted-foreground">
              <div className="size-11 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center mx-auto mb-3">
                <BarChart3 className="size-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium text-foreground">No subject data available</p>
            </div>
          ) : (
            <>
              {/* Mobile 1-per-row Card List */}
              <div className="md:hidden p-3 bg-slate-50/40 dark:bg-zinc-950/30 space-y-2.5">
                {subjectAverages.map((row) => {
                  const pct = row.maxMarks > 0 ? Math.min(100, Math.round((row.averageMarks / row.maxMarks) * 100)) : 0;
                  return (
                    <div
                      key={row.subject}
                      className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2.5 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
                            <GraduationCap className="size-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">{row.subject}</p>
                            <p className="text-[11px] text-muted-foreground tabular-nums">{row.studentCount} students</p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={`rounded-full font-semibold text-[11px] px-2.5 py-0.5 shrink-0 ${getPerformanceBadge(row.averageMarks, row.maxMarks)}`}
                        >
                          {row.highestGrade}
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs tabular-nums">
                          <span className="text-muted-foreground">Avg. Marks</span>
                          <span>
                            <span className={`font-semibold ${getPerformanceColor(row.averageMarks, row.maxMarks)}`}>
                              {row.averageMarks}
                            </span>
                            <span className="text-muted-foreground"> / {row.maxMarks}</span>
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${getPerformanceBar(row.averageMarks, row.maxMarks)}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40">
                    <TableRow className="border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                      <TableHead className="px-5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Subject</TableHead>
                      <TableHead className="text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">Students</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 w-56">Avg. Marks</TableHead>
                      <TableHead className="px-5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">Highest Grade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subjectAverages.map((row) => {
                      const pct = row.maxMarks > 0 ? Math.min(100, Math.round((row.averageMarks / row.maxMarks) * 100)) : 0;
                      return (
                        <TableRow key={row.subject} className="border-slate-100 dark:border-zinc-800 hover:bg-slate-50/70 dark:hover:bg-zinc-900/40">
                          <TableCell className="px-5 py-3.5 font-semibold">
                            <div className="flex items-center gap-2.5">
                              <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
                                <GraduationCap className="size-4" aria-hidden="true" />
                              </div>
                              <span>{row.subject}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center tabular-nums text-sm text-muted-foreground">
                            {row.studentCount}
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs tabular-nums">
                                <span className={`font-semibold ${getPerformanceColor(row.averageMarks, row.maxMarks)}`}>
                                  {row.averageMarks}
                                </span>
                                <span className="text-muted-foreground">/ {row.maxMarks} ({pct}%)</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${getPerformanceBar(row.averageMarks, row.maxMarks)}`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="px-5 text-center">
                            <Badge
                              variant="outline"
                              className={`rounded-full font-semibold text-[11px] px-2.5 py-0.5 ${getPerformanceBadge(row.averageMarks, row.maxMarks)}`}
                            >
                              {row.highestGrade}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
