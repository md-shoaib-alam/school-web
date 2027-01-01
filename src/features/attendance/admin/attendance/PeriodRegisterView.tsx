"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, FileSpreadsheet, FileText, Loader2, MoreVertical, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DownloadButton } from "@/components/ui/download-button";
import { ExportStatusDock, type ExportCapsuleStatus } from "./ExportStatusDock";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePeriodDraft } from "./use-period-draft";
import { PeriodMarkDialog, type PeriodEdit } from "./PeriodMarkDialog";
import { useAppStore } from "@/store/use-app-store";
import { cn } from "@/lib/utils";
import type { ClassItem } from "./ClassRegisterList";
import type { AttendanceRecordItem, StudentRow } from "./ClassRegisterView";
import { formatMonthLabel, getNextMonth, getPrevMonth } from "./calendar-utils";
import { buildRegister, periodCalendar, lessonMark, labels, rate, summaryHeaders, summaryCounts, subjectName, type RegisterDay } from "./period-register";

interface Props {
  session?: string;
  month: string;
  classes: ClassItem[];
  selected: ClassItem;
  days: RegisterDay[];
  students: StudentRow[];
  daily: AttendanceRecordItem[];
  summary: boolean;
  onTab: (tab: "summary" | "register") => void;
  back: () => void;
  navigate: (slug: string, month: string) => void;
  onDaily?: () => void;
}

const control = "h-9 sm:h-10 w-full min-w-0 rounded-full border-border bg-muted px-3 sm:px-4 text-xs sm:text-sm font-medium focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0";
const nameCell = "sticky left-0 z-10 w-28 min-w-28 max-w-28 sm:w-44 sm:min-w-44 sm:max-w-44 border-r bg-card px-3 py-2.5 text-left";
const heading = "whitespace-nowrap bg-slate-50 dark:bg-zinc-900 px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500";
const tone = {
  present: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  mixed: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  absent: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  pending: "bg-muted text-muted-foreground",
  late: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  leave: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
};

export function PeriodRegisterView({ session, month, classes, selected, days, students, daily, summary, onTab, back, navigate, onDaily }: Props) {
  const school = useAppStore(state => state.currentTenantName);
  const logo = useAppStore(state => state.currentTenantLogo);
  const role = useAppStore(state => state.currentUser?.role);
  const canEdit = !onDaily && (role === "admin" || role === "super_admin");
  const draft = usePeriodDraft(selected.id, days);
  const preview = draft.preview;
  const dateCount = new Set(draft.pending.map(item => item.date)).size;
  const changeCount = draft.pending.reduce((n,item) => n + item.records.length, 0);
  const changedCells = useMemo(() => new Set(draft.pending.flatMap(item =>
    item.records.map(record => item.date + ":" + record.studentId))), [draft.pending]);
  const [edit, setEdit] = useState<PeriodEdit | null>(null);
  const [periodFilter, setPeriod] = useState("");
  const [subjectFilter, setSubject] = useState("");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState<{ student: string; date: string } | null>(null);
  const [busy, setBusy] = useState("");
  const [exportStatus, setExportStatus] = useState<ExportCapsuleStatus | null>(null);
  const exportTimerRef = useRef<number>(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayColRef = useRef<HTMLTableCellElement>(null);
  const todayStr = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }, []);
  const todayYearMonth = todayStr.slice(0, 7);

  const showExportCapsule = useCallback((next: ExportCapsuleStatus, autoClearMs = 0) => {
    window.clearTimeout(exportTimerRef.current);
    setExportStatus(next);
    if (autoClearMs > 0) {
      exportTimerRef.current = window.setTimeout(() => setExportStatus(null), autoClearMs);
    }
  }, []);
  const { subjects, subject, periods, period, register } = useMemo(() => {
    const calendar = periodCalendar(preview, daily);
    const lessons = calendar.flatMap(d => d.lessons);
    const subjects = [...new Set(lessons.map(subjectName))].sort((a,b) => a.localeCompare(b));
    const subject = subjects.includes(subjectFilter) ? subjectFilter : subjects[0] ?? "";
    const periods = [...new Set(lessons.filter(l => subjectName(l) === subject).map(l => l.periodNumber))].sort((a,b) => a-b);
    const period = periods.some(n => String(n) === periodFilter) ? periodFilter : "";
    const term = search.trim().toLowerCase();
    const visible = students.filter(s => [s.name, s.rollNumber, s.admissionNo].some(v => String(v ?? "").toLowerCase().includes(term)));
    return { subjects, subject, periods, period, register: buildRegister(visible, calendar, period, subject) };
  }, [students, preview, daily, periodFilter, subjectFilter, search]);
  const { columns, rows, total } = register;
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      if (!container) return;
      if (!summary && month === todayYearMonth && todayColRef.current) {
        const target = todayColRef.current;
        const stickyLeftWidth = window.innerWidth < 640 ? 112 : 176;
        const visibleAreaWidth = Math.max(0, container.clientWidth - stickyLeftWidth);
        const targetCenter = target.offsetLeft + target.offsetWidth / 2;
        container.scrollLeft = Math.max(0, targetCenter - stickyLeftWidth - visibleAreaWidth / 2);
      } else {
        container.scrollLeft = 0;
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [month, todayYearMonth, summary, subject, period, columns.length]);
  const [lessonCount, ...breakdown] = summaryCounts(total);
  const person = rows.find(r => r.student.id === detail?.student);
  const cell = person?.cells.find(c => c.day.date === detail?.date);
  const classLabel = [selected.name, selected.section].filter(Boolean).join(" · ");
  const monthLabel = formatMonthLabel(month);
  const go = (next: string) => navigate(selected.slug!, next);
  const exportFile = async (type: "PDF" | "Excel") => {
    setBusy(type);
    showExportCapsule({ state: "preparing", label: `Preparing ${type} register…` });
    try {
      const { exportPeriodRegister } = await import("./templates/period-register-export");
      await exportPeriodRegister(register, type, { school: school || "School", logo, session, classLabel, month, monthLabel, period, summary });
      showExportCapsule({ state: "done", label: `${type} downloaded` }, 2500);
    } catch {
      showExportCapsule({ state: "error", label: `Could not export ${type}` }, 3200);
    } finally {
      setBusy("");
    }
  };

  return (
    <section aria-label="Period attendance register" className={cn("min-w-0 space-y-4", draft.dirty && "pb-24")}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            disabled={draft.dirty} onClick={back}
            aria-label="Back to classes"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 sm:px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer group shrink-0"
          >
            <ArrowLeft className="size-3.5 text-brand dark:text-blue-400 transition-transform group-hover:-translate-x-0.5" />
            <span>Back</span>
          </button>
          <div className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3.5 text-xs text-slate-400">
            <span>Attendance</span>
            <span>›</span>
            <h2 className="font-semibold text-slate-700 dark:text-zinc-200 whitespace-nowrap">
              {summary ? "Period Summary" : "Period Register"}
            </h2>
          </div>
          <span className="sm:hidden inline-flex h-9 items-center rounded-full border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 text-xs font-bold text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate shadow-2xs">
            {summary ? "Summary" : "Period Register"}
          </span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onDaily && (
            <Button variant="outline" size="sm" className="hidden sm:inline-flex h-9 rounded-full px-3.5 text-xs font-semibold cursor-pointer" onClick={onDaily}>
              Daily register
            </Button>
          )}
          {/* Desktop export buttons */}
          <div className="hidden sm:flex items-center gap-2">
            {(["Excel", "PDF"] as const).map(type => (
              <DownloadButton
                key={type}
                size="sm"
                variant="outline"
                label={type}
                keepLabel
                title={`Download Period Register ${type}`}
                disabled={draft.dirty || !rows.length || !columns.length || (!!busy && busy !== type)}
                state={busy === type ? "downloading" : "idle"}
                onDownload={() => exportFile(type)}
                className="h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs"
              />
            ))}
          </div>
          {/* Mobile 3-dot export menu */}
          <div className="sm:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  disabled={draft.dirty || !!busy || !rows.length || !columns.length}
                  className="size-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 shadow-2xs shrink-0 focus-visible:ring-0"
                  aria-label="Export options"
                >
                  {busy ? <Loader2 className="size-4 animate-spin" /> : <MoreVertical className="size-4" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={6} className="w-44 rounded-2xl p-1.5 border border-slate-200/90 dark:border-zinc-800 shadow-lg">
                <DropdownMenuItem
                  onClick={() => exportFile("Excel")}
                  disabled={draft.dirty || !!busy || !rows.length || !columns.length}
                  className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium focus:bg-brand/10 focus:text-brand dark:focus:bg-brand/20 dark:focus:text-blue-300"
                >
                  <FileSpreadsheet className="size-3.5 text-brand dark:text-blue-400" />
                  <span>Download Excel</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => exportFile("PDF")}
                  disabled={draft.dirty || !!busy || !rows.length || !columns.length}
                  className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium focus:bg-brand/10 focus:text-brand dark:focus:bg-brand/20 dark:focus:text-blue-300"
                >
                  <FileText className="size-3.5 text-brand dark:text-blue-400" />
                  <span>Download PDF</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <div className="min-w-0 space-y-2.5 sm:space-y-3.5 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card p-3 sm:p-5 shadow-2xs">
        <div className="grid min-w-0 grid-cols-[1fr_1.15fr] sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5">
          <Select
            disabled={draft.dirty}
            value={selected.id}
            onValueChange={(val) => {
              const cls = classes.find((c) => c.id === val);
              if (cls?.slug) navigate(cls.slug, month);
            }}
          >
            <SelectTrigger aria-label="Class" className={control}>
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id} className="rounded-xl">
                  {[c.name, c.section].filter(Boolean).join(" · ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex h-9 sm:h-10 min-w-0 items-center justify-between rounded-full border border-border bg-muted px-0.5 sm:px-1">
            <Button variant="ghost" size="icon" className="size-7 sm:size-8 rounded-full shrink-0 cursor-pointer" aria-label="Previous month" disabled={draft.dirty} onClick={() => go(getPrevMonth(month))}>
              <ChevronLeft className="size-3.5 sm:size-4" />
            </Button>
            <span className="text-xs font-semibold sm:text-sm text-foreground whitespace-nowrap truncate">
              <span className="sm:hidden">{monthLabel.slice(0, 3)} {month.split("-")[0]}</span>
              <span className="hidden sm:inline">{monthLabel}</span>
            </span>
            <Button variant="ghost" size="icon" className="size-7 sm:size-8 rounded-full shrink-0 cursor-pointer" aria-label="Next month" disabled={draft.dirty} onClick={() => go(getNextMonth(month))}>
              <ChevronRight className="size-3.5 sm:size-4" />
            </Button>
          </div>

          <Input
            aria-label="Search students"
            type="search"
            placeholder="Search name, roll..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(control, "col-span-2 lg:col-span-1")}
          />
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-2 sm:gap-2.5 sm:grid-cols-3">
          <Select
            value={subject || "__none__"}
            disabled={draft.dirty || !subjects.length}
            onValueChange={(val) => {
              setSubject(val === "__none__" ? "" : val);
              setPeriod("");
            }}
          >
            <SelectTrigger aria-label="Subject" className={control}>
              <SelectValue placeholder="No subjects" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              {!subjects.length && <SelectItem value="__none__" className="rounded-xl">No subjects</SelectItem>}
              {subjects.map((s) => (
                <SelectItem key={s} value={s} className="rounded-xl">
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={period || "__all__"}
            disabled={!periods.length}
            onValueChange={(val) => setPeriod(val === "__all__" ? "" : val)}
          >
            <SelectTrigger aria-label="Period" className={control}>
              <SelectValue placeholder="All periods" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="__all__" className="rounded-xl">All periods</SelectItem>
              {periods.map((n) => (
                <SelectItem key={n} value={String(n)} className="rounded-xl">
                  Period {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="relative col-span-2 grid grid-cols-2 h-9 sm:h-10 rounded-full border border-border bg-muted p-0.5 sm:p-1 sm:col-span-1">
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 sm:top-1 sm:bottom-1 sm:left-1 w-[calc(50%-2px)] sm:w-[calc(50%-4px)] rounded-full bg-brand shadow-2xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                summary ? "translate-x-full" : "translate-x-0",
              )}
            />
            {(["register", "summary"] as const).map((tab) => {
              const active = summary === (tab === "summary");
              return (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onTab(tab)}
                  className={cn(
                    "relative z-10 rounded-full text-xs font-semibold capitalize transition-colors duration-200 cursor-pointer",
                    active
                      ? "text-white"
                      : "text-muted-foreground hover:text-foreground hover:bg-slate-200/70 dark:hover:bg-white/[0.07]",
                  )}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        <dl className="grid grid-cols-4 gap-1.5 sm:gap-2.5 border-t border-slate-100 dark:border-zinc-800 pt-2.5 sm:pt-3.5">
          {[
            { label: "Rate", fullLabel: "Attendance", value: rate(total), tone: "text-foreground" },
            { label: "Present", fullLabel: "Attended", value: total.attended, tone: "text-emerald-600 dark:text-emerald-400" },
            { label: "Absent", fullLabel: "Absent", value: total.absent, tone: "text-rose-600 dark:text-rose-400" },
            { label: "Pending", fullLabel: "Unmarked", value: total.pending, tone: "text-muted-foreground" },
          ].map(({ label, fullLabel, value, tone: valueTone }) => (
            <div key={fullLabel} className="rounded-xl sm:rounded-2xl border border-slate-200/70 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-800/40 px-2 py-2 sm:px-3.5 sm:py-2.5 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-0.5 sm:gap-2 min-w-0">
              <dt className="text-[9.5px] sm:text-[11px] font-semibold uppercase tracking-wide sm:tracking-wider text-muted-foreground truncate">
                <span className="sm:hidden">{label}</span>
                <span className="hidden sm:inline">{fullLabel}</span>
              </dt>
              <dd className={cn("text-sm sm:text-lg font-bold tabular-nums leading-none", valueTone)}>{value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10.5px] sm:text-[11px] text-muted-foreground">
          {!summary && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 sm:gap-1.5">
              {[
                ["P", "Present", "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"],
                ["A", "Absent", "bg-rose-500/10 text-rose-700 dark:text-rose-300"],
                ["L", "Late", "bg-amber-500/10 text-amber-700 dark:text-amber-300"],
                ["LV", "Leave", "bg-blue-500/10 text-blue-700 dark:text-blue-300"],
                ["—", "Unmarked", "bg-muted text-muted-foreground"],
              ].map(([code, name, cls]) => (
                <span key={code} className="inline-flex items-center gap-1">
                  <span className={cn("inline-flex min-w-4.5 sm:min-w-5 items-center justify-center rounded-md px-1 py-0.5 text-[9.5px] sm:text-[10px] font-bold", cls)}>
                    {code}
                  </span>
                  <span>{name}</span>
                </span>
              ))}
            </div>
          )}
          <p className="hidden sm:block leading-relaxed">
            Late counts as attended · Leave &amp; unmarked excluded from %{!summary && (canEdit ? " · Apply edits on each date, then tap Save all" : " · Tap a cell for details")}
          </p>
        </div>
      </div>
      {!rows.length || !columns.length ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card py-14 px-6 text-center shadow-2xs">
          <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
            {!rows.length || search.trim() ? (
              <SearchX className="size-6" aria-hidden="true" />
            ) : (
              <CalendarDays className="size-6" aria-hidden="true" />
            )}
          </div>
          <h3 className="text-base font-semibold tracking-tight text-foreground">
            {!rows.length
              ? "No matching students"
              : period || subject
              ? "No lessons match these filters"
              : "No scheduled lessons yet"}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 max-w-sm leading-relaxed">
            {!rows.length
              ? "Try a different name, roll number, or admission number."
              : period || subject
              ? "Change the selected subject or period to view attendance."
              : "There are no scheduled lessons or attendance records for this month."}
          </p>
          {(search.trim() || period) && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setPeriod("");
              }}
              className="mt-5 h-9 rounded-full px-4 text-xs font-semibold cursor-pointer"
            >
              {search.trim() ? "Clear search" : "Show all periods"}
            </Button>
          )}
        </div>
      ) : (
        <div ref={scrollContainerRef} role="region" aria-label="Monthly register" tabIndex={0} className="no-scrollbar isolate max-h-[calc(100dvh-100px)] lg:max-h-[calc(100dvh-110px)] max-w-full overflow-auto overscroll-x-contain rounded-2xl border bg-card">
          <table className="w-full border-separate border-spacing-0 text-center text-xs tabular-nums">
            <thead className="sticky top-0 z-20">
              <tr>
                <th scope="col" className={cn(nameCell,"bg-slate-50 dark:bg-zinc-900 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500")}>Student</th>
                <th scope="col" className={heading}>Rate</th>
                {summary ? summaryHeaders.map(h => <th key={h} className={heading}>{h}</th>) :
                  columns.map(d => {
                    const isToday = d.date === todayStr;
                    const weekday = new Date(d.date + "T12:00:00").toLocaleDateString("en-IN", { weekday: "short" }).slice(0, 2);
                    const markable = canEdit ? d.selected.filter(lesson => lesson.timetableId && lesson.lessonVersion) : [];
                    return (
                      <th key={d.date} ref={isToday ? todayColRef : undefined} scope="col" className={cn(heading, "min-w-[54px] py-2 border-r border-slate-200/60 dark:border-zinc-800/60 border-b border-slate-200/80 dark:border-zinc-800")}>
                        <div className="flex flex-col items-center justify-center gap-0.5 normal-case tracking-normal">
                          <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                            {weekday}
                          </span>
                          {isToday ? (
                            <span className="mx-auto flex size-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white shadow-xs">
                              {Number(d.date.slice(-2))}
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 leading-6 tabular-nums">
                              {Number(d.date.slice(-2))}
                            </span>
                          )}
                          {markable.length === 1 && (
                            <button
                              type="button"
                              aria-label={`Mark ${subject} period ${markable[0].periodNumber} on ${d.date}`}
                              title={`Mark P${markable[0].periodNumber}`}
                              disabled={draft.saving} onClick={() => setEdit({ day: d, lesson: markable[0], students: rows.map(row => row.student) })}
                              className="mx-auto mt-0.5 flex size-9 items-center justify-center rounded-full text-slate-400 hover:bg-brand/15 hover:text-brand dark:text-zinc-500 dark:hover:bg-brand/20 dark:hover:text-blue-300 transition-colors cursor-pointer"
                            >
                              <ChevronDown className="size-3.5" />
                            </button>
                          )}
                          {markable.length > 1 && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={`Mark periods on ${d.date}`}
                                  title="Select period to mark"
                                  className="mx-auto mt-0.5 flex size-9 items-center justify-center rounded-full text-slate-400 hover:bg-brand/15 hover:text-brand dark:text-zinc-500 dark:hover:bg-brand/20 dark:hover:text-blue-300 transition-colors cursor-pointer"
                                >
                                  <ChevronDown className="size-3.5" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="center" sideOffset={4} className="w-36 rounded-2xl p-1.5 border border-slate-200/90 dark:border-zinc-800 shadow-lg">
                                {markable.map(lesson => (
                                  <DropdownMenuItem
                                    key={lesson.periodNumber}
                                    disabled={draft.saving} onClick={() => setEdit({ day: d, lesson, students: rows.map(row => row.student) })}
                                    className="cursor-pointer rounded-xl px-2.5 py-1.5 text-xs font-medium focus:bg-brand/10 focus:text-brand dark:focus:bg-brand/20 dark:focus:text-blue-300"
                                  >
                                    Mark P{lesson.periodNumber}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                      </th>
                    );
                  })}
              </tr>
            </thead>
            <tbody>
              {rows.map(({student, totals, cells}) => (
                <tr key={student.id} className="[&>*]:border-t">
                  <th scope="row" className={cn(nameCell,"break-words font-medium")}>
                    {student.name}<span className="block text-[10px] text-muted-foreground">Roll {student.rollNumber || "—"}</span>
                  </th>
                  <td className="px-2 font-semibold">{rate(totals)}</td>
                  {summary ? summaryCounts(totals).map((n,i) =>
                    <td key={i}>{n}</td>) : cells.map(c => (
                    <td key={c.day.date} className="p-1">
                      <button className={cn("min-h-10 w-full whitespace-nowrap rounded-lg px-1.5 font-semibold",tone[c.displayStatus], changedCells.has(c.day.date + ":" + student.id) && "ring-2 ring-inset ring-brand")}
                        aria-label={`${student.name}, ${c.day.date}, ${subject}, ${c.text}`}
                        onClick={() => setDetail({student:student.id,date:c.day.date})}>{c.text}</button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {summary && lessonCount > 0 && (
        <figure className="space-y-3 rounded-2xl border bg-card p-4">
          <figcaption className="break-words text-sm font-semibold">{subject} attendance · {rate(total)}</figcaption>
          {breakdown.map((value, i) => (
            <div key={summaryHeaders[i+1]} className="flex items-center gap-3 text-xs">
              <span className="w-16">{summaryHeaders[i+1]}</span>
              <div aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div className={cn("h-full rounded-full", ["bg-emerald-500","bg-rose-500","bg-amber-500","bg-blue-500","bg-slate-400"][i])}
                  style={{width: (100 * value / lessonCount) + "%"}} />
              </div>
              <span className="w-9 text-right font-medium tabular-nums">{value}</span>
            </div>
          ))}
        </figure>
      )}
      {canEdit && draft.dirty && (
        <div className="sticky z-30 bottom-[calc(5rem+env(safe-area-inset-bottom))] mx-auto flex max-w-lg flex-wrap items-center justify-center gap-2 rounded-2xl border bg-card p-2 shadow-lg">
          <div className="min-w-0 flex-auto text-center text-xs font-medium">
            <span className="block truncate">{draft.pending[0].subject} · {dateCount} {dateCount === 1 ? "date" : "dates"}</span>
            {changeCount} unsaved {changeCount === 1 ? "mark" : "marks"}
          </div>
          <Button variant="outline" disabled={draft.saving} onClick={() => { if (window.confirm("Discard all unsaved attendance changes?")) draft.discard(); }}>Discard</Button>
          <Button disabled={draft.saving} onClick={draft.save}>{draft.saving ? "Saving…" : "Save all"}</Button>
          {draft.error && <p className="w-full text-center text-xs text-destructive" role="alert">{draft.error}</p>}
        </div>
      )}
      {canEdit && edit && <PeriodMarkDialog edit={edit} onApply={records => { draft.apply(edit, records); setEdit(null); }} classLabel={classLabel}
        filtered={!!search.trim()} onClose={() => setEdit(null)} />}
      <Dialog open={!!cell} onOpenChange={open => { if (!open) setDetail(null); }}>
        {cell && person && <DialogContent className="no-scrollbar max-h-[85dvh] w-[calc(100%-1.5rem)] sm:max-w-[460px] overflow-y-auto rounded-3xl bg-card p-5 sm:p-6 gap-4">
          <DialogHeader className="min-w-0 pr-7 pb-3.5 border-b border-slate-100 dark:border-zinc-800 text-left">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-zinc-800 text-xs font-semibold text-slate-500 dark:text-zinc-400">
                {person.student.name
                  .split(" ")
                  .filter(Boolean)
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              <div className="min-w-0 space-y-0.5">
                <DialogTitle className="break-words text-base sm:text-lg font-bold tracking-tight leading-snug">
                  {person.student.name}
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-[13px] tabular-nums">
                  {classLabel} · {cell.day.date}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {cell.entry?.approvedLeave && (
            <p className="rounded-xl bg-muted/60 px-3 py-2 text-xs font-medium text-muted-foreground">
              Approved full-day leave
            </p>
          )}
          <ol className="min-w-0 space-y-2.5">
            {cell.day.selected.map(l => {
              const mark = lessonMark(cell.entry, l);
              const meta = [l.startTime && l.endTime && `${l.startTime}–${l.endTime}`, l.teacherName].filter(Boolean).join(" · ");
              return (
                <li key={l.periodNumber} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-800/40 px-3.5 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white dark:bg-zinc-800 border border-slate-200/70 dark:border-zinc-700/80 text-xs font-bold text-slate-600 dark:text-zinc-300 tabular-nums">
                      P{l.periodNumber}
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-semibold text-foreground truncate">{subjectName(l)}</p>
                        <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold leading-none shrink-0", tone[mark || "pending"])}>
                          {mark ? labels[mark] : "Unmarked"}
                        </span>
                      </div>
                      {meta && (
                        <p className="text-xs text-muted-foreground truncate tabular-nums">{meta}</p>
                      )}
                    </div>
                  </div>
                  {canEdit && !cell.entry?.approvedLeave && l.timetableId && l.lessonVersion && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 rounded-full px-3.5 text-xs font-semibold text-brand dark:text-blue-300 bg-brand/10 hover:bg-brand/15 hover:text-brand dark:hover:text-blue-200 border border-brand/25 shrink-0 cursor-pointer"
                      disabled={draft.saving} aria-label={`Edit period ${l.periodNumber}`}
                      onClick={() => {
                        setDetail(null);
                        setEdit({ day: cell.day, lesson: l, students: [person.student] });
                      }}
                    >
                      {mark ? "Edit" : "Mark"}
                    </Button>
                  )}
                </li>
              );
            })}
          </ol>
        </DialogContent>}
      </Dialog>
      <ExportStatusDock status={exportStatus} />
    </section>
  );
}
