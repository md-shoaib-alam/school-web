"use client";

import { periodProgress } from "./period-progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { useAttendanceSettings } from "../../settings";
import { TeacherAttendance } from "../../teacher/take-attendance";
import { useUrlSearch } from "@/hooks/use-url-search";
import { useUrlTab } from "@/hooks/use-url-tab";
import { useState, useMemo, useEffect, useLayoutEffect, useRef } from "react";
import { usePillSlider } from "@/lib/pill-slider";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import {
  Calendar as CalendarIcon,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Search,
  ArrowUpDown,
  ChevronDown,
  MoreHorizontal,
  BookOpen,
  BarChart2,
  FileSpreadsheet,
  X,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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
import { HoverList } from "@/components/shared/hover-list";
import { Calendar } from "@/components/ui/calendar";
import { useAppStore } from "@/store/use-app-store";
import { useAcademicYears } from "@/features/academics/hooks/use-academic-years";
import { ClassDailyAttendanceView } from "./class-daily-attendance-view";
import { isDateOutsideSession } from "./academic-session";
import { AcademicSessionBanner } from "./academic-session-banner";
import { AttendanceRegisterView } from "./AttendanceRegisterView";
import { AdminStudentAttendanceReports } from "./AttendanceReportsView";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

function buildClassSlug(name: string, section: string): string {
  return `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${section.toLowerCase().trim()}`;
}

function parseDateParam(raw: string | null | undefined): Date | null {
  if (!raw) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return isNaN(d.getTime()) ? null : d;
}

export type ClassAttendanceStatus = "pending" | "marked" | "partial" | "off-day";

export interface ClassAttendanceRow {
  id: string;
  slug?: string;
  name: string;
  section: string;
  totalStudents: number;
  status: ClassAttendanceStatus;
  isReal?: boolean;
  present?: number;
  absent?: number;
  unmarked?: number;
  progress?: string;
  markedBy?: string;
  rate?: number;
}

export function DailyMarkingView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentTenantId = useAppStore(store => store.currentTenantId);
  const settings = useAttendanceSettings(currentTenantId);
  const periodMode = settings.data?.mode === "period";
  const { academicYears = [] } = useAcademicYears();

  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const fromUrl = parseDateParam(searchParams?.get("date"));
    return fromUrl || new Date();
  });
  const dateStr = format(selectedDate, "yyyy-MM-dd");
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const isToday = dateStr === todayStr;

  const [previousDateParam, setPreviousDateParam] = useState(searchParams?.get("date"));
  if (previousDateParam !== (searchParams?.get("date"))) {
    setPreviousDateParam(searchParams?.get("date"));
    const fromUrl = parseDateParam(searchParams?.get("date"));
    if (fromUrl) setSelectedDate(fromUrl);
  }

  const activeYear = useMemo(
    () => academicYears.find((a: any) => a.isCurrent || a.isActive) ?? academicYears[0],
    [academicYears],
  );

  const session = useMemo(() => {
    return activeYear?.startDate && activeYear?.endDate
      ? { start: String(activeYear.startDate), end: String(activeYear.endDate) }
      : null;
  }, [activeYear]);

  const sessionRange = useMemo(() => {
    if (!session) return null;
    const toLocal = (iso: string) => {
      const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
      return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
    };
    const start = toLocal(session.start);
    const end = toLocal(session.end);
    return start && end ? { start, end } : null;
  }, [session]);

  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [activeTab, setActiveTab] = useUrlTab("all", ["all", "marked", "partial", "pending", "off-days"]);
  const [searchQuery, setSearchQuery] = useUrlSearch();
  const [sortBy, setSortBy] = useState<"name" | "status" | "total">("name");
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  // Fetch classes for the school
  const { data: serverClasses = [] } = useQuery({
    queryKey: ["classes", "attendance-day", currentTenantId],
    enabled: Boolean(currentTenantId),
    queryFn: async ({ signal }) => {
      const res = await apiFetch("/api/classes?limit=100", { signal });
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : (data?.items ?? data?.classes ?? []);
    },
  });

  // Fetch school working days
  const { data: tenantSettings } = useQuery({
    queryKey: ["tenant-settings", currentTenantId],
    enabled: Boolean(currentTenantId),
    queryFn: async ({ signal }) => {
      const res = await apiFetch("/api/tenant-settings", { signal });
      if (!res.ok) throw new Error("Failed to load school settings");
      return res.json();
    },
  });

  // Fetch school holidays
  const { data: holidaysRes } = useQuery({
    queryKey: ["events", "holidays", currentTenantId],
    enabled: Boolean(currentTenantId),
    queryFn: async ({ signal }) => {
      const res = await apiFetch("/api/events?type=holiday", { signal });
      if (!res.ok) return { data: [] };
      return res.json();
    },
  });

  const workingDaysSet = useMemo(() => {
    const raw = tenantSettings?.workingDays;
    const list: string[] = Array.isArray(raw) && raw.length > 0
      ? raw
      : ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    return new Set(list.map((d) => String(d).toLowerCase()));
  }, [tenantSettings]);

  const holidayRanges = useMemo(() => {
    const list = Array.isArray(holidaysRes?.data) ? holidaysRes.data : [];
    return list
      .filter((h: any) => typeof h?.date === "string" && h.date)
      .map((h: any) => ({
        title: String(h.title || "Holiday"),
        start: String(h.date).slice(0, 10),
        end: String(h.endDate || h.date).slice(0, 10),
      }));
  }, [holidaysRes]);

  const isHolidayOrNonWorking = useMemo(() => {
    const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    return (d: Date): { off: boolean; reason?: string } => {
      const dayName = DAY_NAMES[d.getDay()];
      if (!dayName || !workingDaysSet.has(dayName)) {
        return { off: true, reason: "Non-working day" };
      }
      const ds = format(d, "yyyy-MM-dd");
      const hol = holidayRanges.find((r: { start: string; end: string; title: string }) => ds >= r.start && ds <= r.end);
      if (hol) {
        return { off: true, reason: hol.title };
      }
      return { off: false };
    };
  }, [workingDaysSet, holidayRanges]);

  const selectedDayStatus = useMemo(() => isHolidayOrNonWorking(selectedDate), [isHolidayOrNonWorking, selectedDate]);

  // Fetch day summary for selectedDate
  const { data: daySummary, error: summaryError, refetch: retrySummary } = useQuery({
    queryKey: ["attendance-day-summary", currentTenantId, dateStr, periodMode],
    enabled: Boolean(currentTenantId && settings.data),
    staleTime: 0,
    queryFn: async ({ signal }) => {
      const res = await apiFetch(`/api/attendance/day-summary?date=${encodeURIComponent(dateStr)}`, { cache: "no-store", signal });
      if (!res.ok) throw new Error("Could not load attendance progress.");
      return res.json();
    },
  });

  const summaryByClassId = useMemo(() => {
    const map = new Map<string, any>();
    for (const c of daySummary?.classes ?? []) {
      if (c.classId) map.set(c.classId, c);
    }
    return map;
  }, [daySummary]);

  // Hotkey Cmd/Ctrl+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const activeClassSlug = searchParams?.get("classSlug") || searchParams?.get("classId") || null;

  const rows: ClassAttendanceRow[] = useMemo(() => {
    return (serverClasses as any[]).map((cls: any, idx: number) => {
      const totalStudents = Number.isFinite(cls.studentCount)
        ? cls.studentCount
        : (cls.capacity || 0);
      const sum = summaryByClassId.get(cls.id);

      let status: ClassAttendanceStatus = "pending";
      let present: number | undefined;
      let absent: number | undefined;
      let unmarked: number | undefined;
      let rate: number | undefined;
      let markedBy: string | undefined;
      let progress: string | undefined;

      if (periodMode) {
        ({ status, progress, rate, markedBy } = periodProgress(selectedDayStatus.off, sum));
      } else if (selectedDayStatus.off) {
        status = "off-day";
      } else if (sum && sum.studentsMarked > 0) {
        status = totalStudents > 0 && sum.studentsMarked >= totalStudents ? "marked" : "partial";
        present = sum.present;
        absent = sum.absent;
        unmarked = Math.max(0, totalStudents - sum.studentsMarked);
        rate = totalStudents > 0 ? Math.round((sum.present / totalStudents) * 100) : 100;
        markedBy = sum.markedBy || "By School";
      }

      return {
        id: cls.id,
        slug: cls.slug as string | undefined,
        name: cls.name || `Class ${idx + 1}`,
        section: cls.section || "A",
        totalStudents,
        status,
        isReal: true,
        progress,
        present,
        absent,
        unmarked,
        rate,
        markedBy,
      };
    });
  }, [serverClasses, summaryByClassId, selectedDayStatus.off, periodMode]);

  const activeClassRow = useMemo(() => {
    if (!activeClassSlug) return null;
    const target = activeClassSlug.toLowerCase().trim();
    return (
      rows.find((r) => r.slug?.toLowerCase() === target) ||
      rows.find((r) => buildClassSlug(r.name, r.section) === target) ||
      rows.find((r) => r.id === activeClassSlug) ||
      null
    );
  }, [activeClassSlug, rows]);

  const counts = useMemo(() => {
    let marked = 0;
    let partial = 0;
    let pending = 0;
    let offDays = 0;

    rows.forEach((r) => {
      if (r.status === "marked") marked++;
      else if (r.status === "partial") partial++;
      else if (r.status === "off-day") offDays++;
      else pending++;
    });

    return { all: rows.length, marked, partial, pending, offDays };
  }, [rows]);

  const tabBoxRef = useRef<HTMLDivElement>(null);
  const tabActivePillRef = useRef<HTMLDivElement>(null);
  const tabHoverPillRef = useRef<HTMLDivElement>(null);
  const tabHoveredRef = useRef<HTMLElement | null>(null);
  const prevActiveTabRef = useRef(activeTab);
  const placeTabPill = usePillSlider(tabBoxRef);

  useLayoutEffect(() => {
    const box = tabBoxRef.current;
    if (!box || (box.offsetWidth === 0 && box.offsetHeight === 0)) return;
    const activeEl = box.querySelector<HTMLElement>("[data-nav][data-active='true']");
    const tabChanged = prevActiveTabRef.current !== activeTab;
    prevActiveTabRef.current = activeTab;
    placeTabPill(tabActivePillRef.current, activeEl, !tabChanged);
    placeTabPill(
      tabHoverPillRef.current,
      tabHoveredRef.current && !tabHoveredRef.current.dataset.active ? tabHoveredRef.current : null,
      true
    );
  }, [activeTab, counts.all, counts.marked, counts.partial, counts.pending, counts.offDays, placeTabPill]);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const box = tabBoxRef.current;
    if (!box) return;
    let lastW = box.offsetWidth;
    const observer = new ResizeObserver(() => {
      if (box.offsetWidth === 0 && box.offsetHeight === 0) return;
      if (Math.abs(box.offsetWidth - lastW) < 12) return;
      lastW = box.offsetWidth;
      placeTabPill(
        tabActivePillRef.current,
        box.querySelector<HTMLElement>("[data-nav][data-active='true']"),
        true
      );
      placeTabPill(
        tabHoverPillRef.current,
        tabHoveredRef.current && !tabHoveredRef.current.dataset.active ? tabHoveredRef.current : null,
        true
      );
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [placeTabPill]);

  const filteredRows = useMemo(() => {
    let result = [...rows];
    if (activeTab === "marked") result = result.filter((r) => r.status === "marked");
    else if (activeTab === "partial") result = result.filter((r) => r.status === "partial");
    else if (activeTab === "pending") result = result.filter((r) => r.status === "pending");
    else if (activeTab === "off-days") result = result.filter((r) => r.status === "off-day");

    if (searchQuery.trim()) {
      const raw = searchQuery.toLowerCase().trim();
      const compactQuery = raw.replace(/[\s-]+/g, "");
      const tokens = raw.split(/[\s-]+/).filter(Boolean);
      result = result.filter((r) => {
        const hay = `${r.name} ${r.section}`.toLowerCase();
        const compactHay = hay.replace(/[\s-]+/g, "");
        if (compactHay.includes(compactQuery)) return true;
        const hayParts = hay.split(/[\s-]+/).filter(Boolean);
        return tokens.every((t) =>
          hayParts.some((p) => (/^\d+$/.test(t) ? p === t : p.startsWith(t))),
        );
      });
    }

    result.sort((a, b) => {
      if (sortBy === "name") {
        return `${a.name} ${a.section}`.localeCompare(`${b.name} ${b.section}`, undefined, { numeric: true });
      }
      if (sortBy === "status") return a.status.localeCompare(b.status);
      if (sortBy === "total") return b.totalStudents - a.totalStudents;
      return 0;
    });

    return result;
  }, [rows, activeTab, searchQuery, sortBy]);

  const handleDateChange = (d: Date) => {
    setSelectedDate(d);
    setDatePickerOpen(false);
    const nextStr = format(d, "yyyy-MM-dd");
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (nextStr === todayStr) params.delete("date");
    else params.set("date", nextStr);
    const q = params.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };

  const attendanceBasePath = useMemo(() => {
    const clean = (pathname || "").replace(/\/+$/, "");
    const idx = clean.indexOf("/attendance");
    return idx >= 0 ? clean.slice(0, idx + "/attendance".length) : clean;
  }, [pathname]);

  const subSegments = useMemo(() => {
    const clean = (pathname || "").replace(/\/+$/, "");
    if (!clean.startsWith(attendanceBasePath)) return [];
    const rest = clean.slice(attendanceBasePath.length).replace(/^\/+/, "");
    return rest ? rest.split("/") : [];
  }, [pathname, attendanceBasePath]);

  const viewParam = searchParams?.get("view");
  const routeMode =
    subSegments[0] === "reports" || viewParam === "reports"
      ? "reports"
      : subSegments[0] === "summary" || viewParam === "summary"
      ? "summary"
      : subSegments[0] === "register" || viewParam === "register"
      ? "register"
      : null;

  if (routeMode === "reports") {
    return (
      <AdminStudentAttendanceReports
        onBackToAttendance={() => {
          router.push(attendanceBasePath, { scroll: false });
        }}
      />
    );
  }
  if (settings.error && !settings.data) {
    return (
      <ErrorState
        title="Couldn't load attendance settings"
        message={settings.error.message}
        onRetry={() => settings.refetch()}
      />
    );
  }
  const needsProgress = periodMode && !routeMode && !activeClassSlug && !daySummary;
  if (needsProgress && summaryError) {
    return <ErrorState title="Couldn’t load attendance progress" message={summaryError.message} onRetry={() => retrySummary()} />;
  }
  if (!settings.data || needsProgress) {
    return (
      <div role="status" aria-label="Loading attendance" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Skeleton className="h-9 w-40 rounded-full" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-36 rounded-full" />
            <Skeleton className="h-9 w-9 rounded-full" />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Skeleton className="h-10 w-full sm:w-80 rounded-full" />
          <Skeleton className="h-10 w-full sm:w-64 rounded-full" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-5 w-28 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-3.5 w-2/3 rounded-full" />
              <Skeleton className="h-1.5 w-full rounded-full" />
              <Skeleton className="h-9 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (routeMode === "register" || routeMode === "summary") {
    return (
      <AttendanceRegisterView
        periodMode={periodMode}
        basePath={attendanceBasePath}
        initialTab={routeMode}
        routeClassSlug={subSegments[1] ? decodeURIComponent(subSegments[1]) : undefined}
        routeMonth={subSegments[2] && /^\d{4}-\d{2}$/.test(subSegments[2]) ? subSegments[2] : undefined}
        sessionStartDate={session?.start}
        sessionEndDate={session?.end}
        onBackToAttendance={() => {
          router.push(attendanceBasePath, { scroll: false });
        }}
      />
    );
  }

  if (activeClassRow) {
    const backToClasses = () => {
      const params = new URLSearchParams(searchParams?.toString() || "");
      params.delete("classSlug");
      params.delete("classId");
      const q = params.toString();
      router.push(q ? `${pathname}?${q}` : pathname, { scroll: false });
    };
    if (periodMode && !isDateOutsideSession(dateStr, session?.start, session?.end)) {
      return <TeacherAttendance key={activeClassRow.id + dateStr} initialClassId={activeClassRow.id} initialDate={dateStr} onBack={backToClasses} />;
    }
    return (
      <ClassDailyAttendanceView
        key={activeClassRow.id + dateStr}
        classId={activeClassRow.id}
        className={activeClassRow.name}
        section={activeClassRow.section}
        selectedDate={selectedDate}
        isRealClass={!!activeClassRow.isReal}
        sessionStart={session?.start}
        sessionEnd={session?.end}
        onSaved={() => {
          queryClient.invalidateQueries({ queryKey: ["attendance-day-summary", currentTenantId, dateStr] });
        }}
        onBack={backToClasses}
      />
    );
  }

  const formattedPickerDate = format(selectedDate, "EEE, MMM d, yyyy");

  return (
    <div className="space-y-2.5 sm:space-y-3 px-1">
      {periodMode && (
        <div
          role="note"
          className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl sm:rounded-full border border-brand/25 bg-brand/5 dark:bg-brand/10 px-3.5 py-2 sm:py-1.5"
        >
          <Clock className="size-3.5 shrink-0 text-brand dark:text-blue-400" />
          <span className="text-[11px] font-semibold text-brand dark:text-blue-300 shrink-0">
            Period mode
          </span>
          <span className="hidden sm:inline text-brand/30 dark:text-blue-400/40">·</span>
          <p className="text-[11.5px] text-slate-600 dark:text-zinc-300 leading-snug">
            A class is marked when every scheduled period is complete. The percentage shows marking progress.
          </p>
        </div>
      )}
      {/* Top Header with Calendar Date Picker */}
      <div className="flex flex-col sm:grid sm:grid-cols-[1fr_auto_1fr] items-stretch sm:items-center gap-2 sm:gap-2.5">
        <div className="flex items-center justify-between gap-2 sm:contents">
          <div className="flex items-center justify-start">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-1.5 shadow-2xs">
              <span
                className={cn(
                  "size-2 rounded-full",
                  isToday ? "bg-brand" : "bg-slate-400 dark:bg-zinc-500",
                )}
              />
              <h1 className="text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50">
                {isToday ? "Today" : format(selectedDate, "EEEE")}
              </h1>
            </div>
          </div>

          <div className="flex items-center justify-end sm:justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-[12px] font-medium leading-none text-slate-600 dark:text-zinc-300 shadow-2xs">
              <span className={cn("size-1.5 rounded-full", counts.marked > 0 ? "bg-emerald-500" : "bg-slate-400")} />
              <span className="font-semibold text-slate-800 dark:text-zinc-100">{counts.marked}</span>
              <span className="text-slate-400 dark:text-zinc-500">of {counts.all} marked</span>
            </span>
          </div>
        </div>

        {/* Calendar Date Picker */}
        <div className="flex items-center justify-between sm:justify-end gap-2">
          <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="inline-flex flex-1 sm:flex-initial h-9 items-center justify-between sm:justify-start gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-[12px] font-medium text-slate-700 dark:text-zinc-200 shadow-sm hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <span className="inline-flex items-center gap-2">
                  <CalendarIcon className="size-3.5 text-slate-500 dark:text-zinc-400" />
                  <span>{formattedPickerDate}</span>
                </span>
                <ChevronDown className="size-3 text-slate-400 dark:text-zinc-500 ml-0.5" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(d) => {
                  if (d) handleDateChange(d);
                }}
                disabled={(d) => {
                  const today = new Date();
                  today.setHours(23, 59, 59, 999);
                  if (d > today) return true;
                  if (sessionRange && (d < sessionRange.start || d > sessionRange.end)) return true;
                  if (isHolidayOrNonWorking(d).off) return true;
                  return false;
                }}
                defaultMonth={
                  selectedDate && (!sessionRange || (selectedDate >= sessionRange.start && selectedDate <= sessionRange.end))
                    ? selectedDate
                    : sessionRange?.end
                }
                initialFocus
              />
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="More attendance options"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 shadow-sm hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <MoreHorizontal className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl p-1 shadow-lg">
              <HoverList pillClassName="rounded-lg">
                <DropdownMenuItem
                  className="rounded-lg px-2.5 py-2 gap-2.5 text-[13px] font-medium"
                  onClick={() => {
                    router.push(`${attendanceBasePath}/register`, { scroll: false });
                  }}
                >
                  <BookOpen className="size-4 text-muted-foreground" />
                  <span>Class Register</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="rounded-lg px-2.5 py-2 gap-2.5 text-[13px] font-medium"
                  onClick={() => {
                    router.push(`${attendanceBasePath}/summary`, { scroll: false });
                  }}
                >
                  <BarChart2 className="size-4 text-muted-foreground" />
                  <span>Summary</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="rounded-lg px-2.5 py-2 gap-2.5 text-[13px] font-medium"
                  onClick={() => {
                    router.push(`${attendanceBasePath}/reports`, { scroll: false });
                  }}
                >
                  <FileSpreadsheet className="size-4 text-muted-foreground" />
                  <span>Reports</span>
                </DropdownMenuItem>
              </HoverList>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <AcademicSessionBanner
        dateStr={dateStr}
        startDate={session?.start}
        endDate={session?.end}
      />

      {selectedDayStatus.off && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 text-xs text-amber-800 dark:text-amber-300 font-medium">
          <AlertCircle className="size-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>
            {selectedDayStatus.reason} — attendance marking is disabled for this date.
          </span>
        </div>
      )}

      {/* Filter Pills + Search & Sort Unified Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        {/* Status Filter Pills */}
        <div
          ref={tabBoxRef}
          className="relative inline-flex flex-nowrap items-center gap-0.5 h-10 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs overflow-x-auto no-scrollbar max-w-full self-start select-none"
          onPointerOver={(event) => {
            const target = (event.target as HTMLElement).closest<HTMLElement>("[data-nav]");
            tabHoveredRef.current = target ?? null;
            placeTabPill(
              tabHoverPillRef.current,
              target && !target.dataset.active ? target : null
            );
          }}
          onPointerLeave={() => {
            tabHoveredRef.current = null;
            placeTabPill(tabHoverPillRef.current, null);
          }}
        >
          <div
            ref={tabHoverPillRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-slate-100 dark:bg-zinc-800 opacity-0 will-change-transform"
          />
          <div
            ref={tabActivePillRef}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute left-0 top-0 z-0 rounded-full opacity-0 will-change-transform transition-colors duration-200 delay-150",
              activeTab === "marked"
                ? "bg-emerald-50 dark:bg-emerald-950/60"
                : activeTab === "partial"
                  ? "bg-amber-50 dark:bg-amber-950/60"
                  : activeTab === "pending"
                    ? "bg-rose-50 dark:bg-rose-950/60"
                    : activeTab === "off-days"
                      ? "bg-slate-200/80 dark:bg-zinc-700/80"
                      : "bg-brand/10 dark:bg-brand/25",
            )}
          />
          {(
            [
              {
                key: "all",
                label: "All",
                count: counts.all,
                activeText: "text-brand dark:text-blue-300",
                activeBadge: "bg-brand text-white",
              },
              {
                key: "marked",
                label: "Marked",
                count: counts.marked,
                activeText: "text-emerald-700 dark:text-emerald-300",
                activeBadge: "bg-emerald-600 text-white",
              },
              {
                key: "partial",
                label: "Partial",
                count: counts.partial,
                activeText: "text-amber-700 dark:text-amber-300",
                activeBadge: "bg-amber-500 text-white",
              },
              {
                key: "pending",
                label: "Pending",
                count: counts.pending,
                activeText: "text-rose-600 dark:text-rose-300",
                activeBadge: "bg-rose-600 text-white",
              },
              {
                key: "off-days",
                label: "Off-days",
                count: counts.offDays,
                activeText: "text-slate-700 dark:text-zinc-200",
                activeBadge: "bg-slate-500 dark:bg-zinc-600 text-white",
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                data-nav=""
                data-active={active ? "true" : undefined}
                aria-pressed={active}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "relative z-10 inline-flex items-center justify-center gap-1.5 h-full rounded-full px-3 text-[12px] font-semibold leading-none transition-colors cursor-pointer select-none shrink-0 whitespace-nowrap",
                  active
                    ? tab.activeText
                    : "text-slate-600 dark:text-zinc-400 hover:text-foreground",
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums transition-colors",
                    active
                      ? tab.activeBadge
                      : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400",
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Sort */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-[290px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search classes..."
              className="w-full h-8.5 pl-9 pr-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[12px] text-slate-800 dark:text-zinc-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand shadow-2xs"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchQuery("");
                  searchInputRef.current?.focus();
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex size-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <Select value={sortBy} onValueChange={(v) => setSortBy(v as "name" | "status" | "total")}>
            <SelectTrigger
              size="sm"
              className="h-8.5 shrink-0 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-[12px] font-medium text-slate-700 dark:text-zinc-200 shadow-2xs"
            >
              <ArrowUpDown className="size-3 text-slate-500 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end" className="rounded-2xl p-1">
              <SelectItem value="name" className="rounded-xl text-[12.5px]">
                Class name
              </SelectItem>
              <SelectItem value="status" className="rounded-xl text-[12.5px]">
                Status
              </SelectItem>
              <SelectItem value="total" className="rounded-xl text-[12.5px]">
                Total students
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Mobile Card List (< md) */}
      <div className="md:hidden space-y-2.5">
        {filteredRows.length === 0 ? (
          <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-10 text-center text-slate-500 dark:text-zinc-400 text-[12px]">
            No classes match the selected filter.
          </div>
        ) : (
          filteredRows.map((row) => {
            const classSlug = buildClassSlug(row.name, row.section);
            const openClass = () => {
              const params = new URLSearchParams(searchParams?.toString() || "");
              params.set("classSlug", classSlug);
              params.set("date", dateStr);
              router.push(`${pathname}?${params.toString()}`, { scroll: false });
            };

            return (
              <div
                key={row.id}
                onClick={() => {
                  if (row.status !== "off-day") openClass();
                }}
                className={cn(
                  "rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3.5 space-y-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors",
                  row.status === "off-day" ? "cursor-not-allowed opacity-75" : "cursor-pointer active:bg-slate-50 dark:active:bg-zinc-900/50",
                )}
              >
                {/* Top Row: Class + Tally | % | Status */}
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-semibold text-slate-900 dark:text-zinc-100 truncate">
                      {row.name} - {row.section}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                      {row.progress ?? (row.status === "marked"
                        ? `Total ${row.totalStudents} · ${row.present ?? row.totalStudents} Present · ${row.absent ?? 0} Absent`
                        : row.status === "partial"
                          ? `Total ${row.totalStudents} · ${row.present ?? 0} Present · ${row.unmarked ?? 0} Left`
                          : `Total ${row.totalStudents}`)}
                    </div>
                  </div>

                  <span className="rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:text-zinc-200 shrink-0">
                    {row.rate !== undefined ? `${row.rate}%` : "—"}
                  </span>

                  {row.status === "pending" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 text-[11px] font-medium text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50 shrink-0">
                      <AlertCircle className="size-3 text-rose-500" />
                      Pending
                    </span>
                  )}
                  {row.status === "marked" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 shrink-0">
                      <CheckCircle2 className="size-3 text-emerald-600" />
                      Marked
                    </span>
                  )}
                  {row.status === "partial" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50 shrink-0">
                      <Clock className="size-3 text-amber-600" />
                      Partial
                    </span>
                  )}
                  {row.status === "off-day" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 shrink-0">
                      Off-day
                    </span>
                  )}
                </div>

                {/* Bottom Row: Marked By | Action Button */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-zinc-800/70">
                  <span className="text-[11.5px] text-slate-500 dark:text-zinc-400">
                    {row.markedBy || (row.status === "off-day" ? "Non-working day" : "Not marked yet")}
                  </span>

                  <button
                    type="button"
                    disabled={row.status === "off-day"}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (row.status !== "off-day") openClass();
                    }}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
                      row.status === "marked"
                        ? "border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200"
                        : "bg-brand hover:bg-brand/90 text-white shadow-2xs",
                    )}
                  >
                    <span>{row.status === "off-day" ? "Off-day" : row.status === "marked" ? "Edit" : periodMode && row.rate === undefined ? "View" : "Mark"}</span>
                    <ArrowRight className="size-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Main Table (>= md) */}
      <div className="hidden md:block rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-zinc-900/40">
                <th className="py-2.5 px-4 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Class
                </th>
                <th className="py-2.5 px-4 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Status
                </th>
                <th className="py-2.5 px-4 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Tally
                </th>
                <th className="py-2.5 px-4 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  {periodMode ? "Progress" : "%"}
                </th>
                <th className="py-2.5 px-4 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Marked By
                </th>
                <th className="py-2.5 px-4 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500 dark:text-zinc-400 text-[12px]">
                    No classes match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const classSlug = buildClassSlug(row.name, row.section);
                  const openClass = () => {
                    const params = new URLSearchParams(searchParams?.toString() || "");
                    params.set("classSlug", classSlug);
                    params.set("date", dateStr);
                    router.push(`${pathname}?${params.toString()}`, { scroll: false });
                  };

                  return (
                    <tr
                      key={row.id}
                      onClick={() => {
                        if (row.status !== "off-day") openClass();
                      }}
                      className={cn(
                        "hover:bg-slate-50/50 dark:hover:bg-zinc-900/30 transition-colors group",
                        row.status === "off-day" ? "cursor-not-allowed opacity-75" : "cursor-pointer",
                      )}
                    >
                      <td className="py-2.5 px-4 whitespace-nowrap text-[13px] font-medium text-slate-900 dark:text-zinc-100 group-hover:text-brand dark:group-hover:text-blue-400 transition-colors">
                        {row.name} - {row.section}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        {row.status === "pending" && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 text-[11px] font-medium text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50">
                            <AlertCircle className="size-3 text-rose-500" />
                            Pending
                          </span>
                        )}
                        {row.status === "marked" && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50">
                            <CheckCircle2 className="size-3 text-emerald-600" />
                            Marked
                          </span>
                        )}
                        {row.status === "partial" && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50">
                            <Clock className="size-3 text-amber-600" />
                            Partial
                          </span>
                        )}
                        {row.status === "off-day" && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700">
                            Off-day
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap text-[12px] text-slate-600 dark:text-zinc-300">
                        {row.progress ?? <>
                        {row.status === "pending" && (
                          <span className="inline-flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-zinc-300">
                              <span className="size-1.5 rounded-full bg-slate-400 inline-block" />
                              Total <span className="font-semibold">{row.totalStudents}</span>
                            </span>
                            <span className="text-slate-400 font-light text-[11px]">—</span>
                          </span>
                        )}
                        {row.status === "marked" && (
                          <span className="inline-flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-zinc-300">
                              <span className="size-1.5 rounded-full bg-emerald-500 inline-block" />
                              Total <span className="font-semibold">{row.totalStudents}</span>
                            </span>
                            <span className="text-slate-500 text-[11px]">
                              {row.present ?? row.totalStudents} Present · {row.absent ?? 0} Absent
                            </span>
                          </span>
                        )}
                        {row.status === "partial" && (
                          <span className="inline-flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-zinc-300">
                              <span className="size-1.5 rounded-full bg-amber-500 inline-block" />
                              Total <span className="font-semibold">{row.totalStudents}</span>
                            </span>
                            <span className="text-slate-500 text-[11px]">
                              {row.present ?? 0} Present · {row.unmarked ?? 0} Left
                            </span>
                          </span>
                        )}
                        </>}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap text-[12px] font-semibold text-slate-700 dark:text-zinc-300">
                        {row.rate !== undefined ? `${row.rate}%` : "—"}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap text-[12px] text-slate-500 dark:text-zinc-400">
                        {row.markedBy || "—"}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap text-right">
                        <button
                          type="button"
                          disabled={row.status === "off-day"}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (row.status !== "off-day") openClass();
                          }}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md px-3 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
                            row.status === "marked"
                              ? "border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800"
                              : "bg-brand hover:bg-brand/90 text-brand-foreground shadow-2xs",
                          )}
                        >
                          <span>{row.status === "off-day" ? "Off-day" : row.status === "marked" ? "Edit" : periodMode && row.rate === undefined ? "View" : "Mark"}</span>
                          <ArrowRight className="size-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
