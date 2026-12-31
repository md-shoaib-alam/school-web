"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, AlertCircle, CheckCircle2, Info, Clock, Eye } from "lucide-react";
import { api } from "@/lib/api";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FixedDock } from "@/components/shared/fixed-dock";
import { useAppStore } from "@/store/use-app-store";
import { cn } from "@/lib/utils";
import { DateStrip } from "./date-strip";
import { DateCalendar } from "./date-calendar";
import { toKey } from "./date-utils";

interface PickerClassRow {
  classId: string;
  name: string;
  section: string;
  total: number;
  marked: number;
  present: number;
  lessonCount: number;
}

const initials = (c: { name: string; section: string }) => `${c.name[0] ?? ""}${c.section}`.toUpperCase();

const classLabel = (c: { name: string; section: string }) =>
  /^class\b/i.test(c.name) ? `${c.name}-${c.section}` : `Class ${c.name}-${c.section}`;

export function AttendancePicker({
  tenantId,
  initialDate,
  periodMode,
  disableDates,
  onPick,
}: {
  tenantId: string | null;
  initialDate: string;
  periodMode: boolean;
  disableDates: (d: Date) => boolean;
  onPick: (classId: string, date: string) => void;
}) {
  const [classId, setClassId] = useState("");
  const [date, setDate] = useState(initialDate);
  const [viewMonth, setViewMonth] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const { currentUser } = useAppStore();

  // Scoped server-side to the classes this teacher is assigned to
  // (class teacher, subject teacher or timetable), unless the school allows all.
  const { data: statusData, isPending: classesLoading, error, refetch } = useQuery({
    queryKey: ["attendance-status", tenantId, currentUser?.id, date, periodMode],
    queryFn: () => api.get<{ classes: PickerClassRow[] }>(`/attendance/status?date=${date}`),
    enabled: !!tenantId,
    staleTime: 0,
  });
  const classes = useMemo(() => statusData?.classes ?? [], [statusData]);

  const todayKey = toKey(new Date());
  const active = classes.find((c) => c.classId === classId);
  const taken = (active?.marked ?? 0) > 0;
  const selectedLabel = `${date === todayKey ? "Today, " : ""}${new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`;

  return (
    <div className="min-h-[calc(100dvh-8.5rem)] w-full flex flex-col justify-between gap-5 pb-2">
      <div className="space-y-4 sm:space-y-5">
        <div className="flex items-center justify-between gap-2.5">
          <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
            <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
              <CalendarDays className="size-3.5" />
            </span>
            <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
              Take Attendance
            </h1>
          </div>
          <div className="w-[145px] shrink-0 sm:hidden">
            <DatePicker
              date={new Date(`${date}T00:00:00Z`)}
              disabled={disableDates}
              onChange={(d) => {
                if (d) {
                  setDate(toKey(d));
                  setViewMonth(new Date(d.getFullYear(), d.getMonth(), 1));
                }
              }}
              className="w-full h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 shadow-2xs text-xs font-semibold text-foreground [&_svg]:text-[#0D9488] dark:[&_svg]:text-[#2DD4BF]"
            />
          </div>
        </div>

      <div className="grid items-start gap-5 md:grid-cols-[340px_1fr]">
        <section
          aria-label="Date"
          className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2.5 sm:p-5 shadow-2xs flex flex-col gap-2.5 sm:gap-0"
        >
          {date !== todayKey && (
            <div className="flex items-center justify-end sm:hidden">
              <button
                type="button"
                onClick={() => {
                  setDate(todayKey);
                  const now = new Date();
                  setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                }}
                className="rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#D1EDE7] transition-colors cursor-pointer"
              >
                Today
              </button>
            </div>
          )}

          <div className="sm:hidden">
            <DateStrip date={date} disableDates={disableDates} onSelect={setDate} />
          </div>
          <div className="hidden sm:block">
            <DateCalendar
              date={date}
              viewMonth={viewMonth}
              onViewMonthChange={setViewMonth}
              disableDates={disableDates}
              onSelect={setDate}
            />
          </div>
        </section>

        <section
          aria-label="Classes"
          className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-2xs space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-foreground">Your Classes</h3>
              {!classesLoading && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
                  {classes.length}
                </span>
              )}
            </div>
          </div>
          {error ? (
            <ErrorState compact message="Could not load classes." onRetry={() => refetch()} />
          ) : classesLoading ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {[...Array(2)].map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-2xl" />
              ))}
            </div>
          ) : classes.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No classes are assigned to you.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {classes.map((c) => {
                const classTaken = c.marked > 0;
                const noLessons = periodMode && !c.lessonCount;
                const picked = classId === c.classId;
                return (
                  <button
                    key={c.classId}
                    type="button"
                    disabled={noLessons}
                    aria-pressed={picked}
                    onClick={() => setClassId(c.classId)}
                    className={cn(
                      "flex flex-col justify-between gap-3 rounded-2xl border p-4 text-left transition-all shadow-2xs cursor-pointer group",
                      noLessons && "opacity-70 disabled:cursor-not-allowed",
                      picked
                        ? "border-[#0D9488] bg-[#E6F4F1]/50 dark:bg-[#0D9488]/15 ring-1 ring-[#0D9488]/25"
                        : "border-slate-200/90 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/60 hover:bg-white dark:hover:bg-zinc-900 hover:border-[#0D9488]/35",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3 w-full">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={cn(
                            "grid size-10 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors",
                            picked
                              ? "bg-[#0D9488] text-white"
                              : "bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF]",
                          )}
                        >
                          {initials(c)}
                        </span>
                        <div className="min-w-0">
                          <span className="block truncate text-sm font-bold text-foreground">
                            {classLabel(c)}
                          </span>
                          <span className="block text-xs text-muted-foreground mt-0.5 tabular-nums">
                            {c.total} students
                          </span>
                        </div>
                      </div>

                      <Badge
                        className={cn(
                          "border-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shrink-0",
                          classTaken
                            ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400"
                            : "bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400",
                        )}
                      >
                        {periodMode ? (noLessons ? "No lessons" : `${c.lessonCount} lesson${c.lessonCount === 1 ? "" : "s"}`) : classTaken ? "Taken" : "Not taken"}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70 dark:border-zinc-800/80 w-full text-xs">
                      <span className="text-muted-foreground tabular-nums">
                        {periodMode ? (noLessons ? "No timetable for this day" : "View lessons") : classTaken ? `${c.present} of ${c.total} present` : "Ready to mark"}
                      </span>
                      <span
                        className={cn(
                          "font-semibold inline-flex items-center gap-1 transition-colors",
                          picked
                            ? "text-[#0D9488] dark:text-[#2DD4BF]"
                            : "text-muted-foreground group-hover:text-[#0D9488]",
                        )}
                      >
                        {noLessons ? null : picked ? (
                          <>
                            <CheckCircle2 className="size-3.5" />
                            <span>Selected</span>
                          </>
                        ) : (
                          <>
                            <span>Select</span>
                            <ArrowRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
                          </>
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
      </div>

      {/* Floating bottom capsule (single-row sleek pill on mobile & desktop) */}
      <div className="sticky bottom-2 z-30 mx-auto w-full sm:w-fit max-w-full flex flex-row items-center justify-between gap-2 sm:gap-3 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md p-1.5 pl-2.5 sm:px-3 sm:py-2 shadow-lg">
        {/* Left status pill */}
        <div className="flex items-center min-w-0">
          {!active ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] sm:text-xs font-medium text-slate-500 dark:text-zinc-400 truncate">
              <span className="size-1.5 rounded-full bg-slate-400 shrink-0" />
              <span className="truncate">No class selected</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] sm:text-xs font-medium text-slate-600 dark:text-zinc-300 tabular-nums min-w-0">
              <span className="font-semibold text-slate-800 dark:text-zinc-100 truncate">
                {classLabel(active)}
              </span>
              {periodMode ? <span>{active.lessonCount} lessons</span> : taken ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-medium shrink-0">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  <span>{active.present}/{active.total}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium shrink-0">
                  <span className="size-1.5 rounded-full bg-amber-500" />
                  <span className="sm:hidden">{active.total}</span>
                  <span className="hidden sm:inline">Not taken · {active.total} students</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Right action pill button */}
        <Button
          type="button"
          size="sm"
          onClick={() => onPick(classId, date)}
          disabled={!active || (periodMode && !active.lessonCount) || !!error || disableDates(new Date(date + "T00:00:00"))}
          className={cn(
            "shrink-0 h-9 sm:h-8.5 px-4 rounded-full text-xs font-semibold gap-1.5 shadow-xs transition-all",
            classId
              ? "bg-brand hover:bg-brand/90 text-brand-foreground cursor-pointer"
              : "bg-muted text-muted-foreground cursor-not-allowed opacity-60",
          )}
        >
          {active && periodMode ? "View lessons" : active ? (
            <>
              {taken ? <Eye className="size-3.5" /> : <ArrowRight className="size-3.5" />}
              <span className="sm:hidden">{taken ? "Review" : "Start"}</span>
              <span className="hidden sm:inline">{taken ? "Review Attendance" : "Start Attendance"}</span>
            </>
          ) : (
            <>
              <ArrowRight className="size-3.5" />
              <span>Select</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
