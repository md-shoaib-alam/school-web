"use client";

import { useUrlTab } from "@/hooks/use-url-tab";
import { useAppStore } from "@/store/use-app-store";
import { useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { ErrorState } from "@/components/shared/error-state";
import { apiFetch } from "@/lib/api";
import { ClassRegisterList, type ClassItem } from "./ClassRegisterList";
import { PeriodRegisterSkeleton } from "./PeriodRegisterSkeleton";
import { PeriodRegisterView } from "./PeriodRegisterView";
import type { RegisterDay } from "./period-register";
import { ClassRegisterView } from "./ClassRegisterView";
import { Skeleton } from "@/components/ui/skeleton";

interface AttendanceRegisterViewProps {
  periodMode: boolean;
  basePath: string;
  initialTab: "register" | "summary";
  routeClassSlug?: string;
  routeMonth?: string;
  onBackToAttendance: () => void;
  sessionStartDate?: string;
  sessionEndDate?: string;
}

function buildClassSlug(name: string, section: string): string {
  return `${name || ""}-${section || ""}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getDefaultYearMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function AttendanceRegisterView({
  periodMode,
  basePath,
  initialTab,
  routeClassSlug,
  routeMonth,
  onBackToAttendance,
  sessionStartDate,
  sessionEndDate,
}: AttendanceRegisterViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const classSlug = routeClassSlug || searchParams.get("classSlug") || "";
  const [activeTab, setActiveTab] = useUrlTab(initialTab, ["register", "summary"]);
  const [layout, setLayout] = useUrlTab("daily", ["daily", "period"], "registerLayout");
  const currentYearMonth =
    routeMonth || searchParams.get("month") || getDefaultYearMonth();

  const navigateRegister = useCallback(
    (opts: { tab: "register" | "summary"; classSlug?: string | null; month?: string | null }) => {
      const targetTab = opts.tab;
      const targetSlug = opts.classSlug ?? "";
      const targetMonth = opts.month || currentYearMonth;
      if (!targetSlug) {
        router.push(`${basePath}/${targetTab}`, { scroll: false });
        return;
      }
      if (targetTab === "summary") {
        router.push(`${basePath}/summary/${encodeURIComponent(targetSlug)}`, { scroll: false });
      } else {
        router.push(
          `${basePath}/register/${encodeURIComponent(targetSlug)}/${encodeURIComponent(targetMonth)}`,
          { scroll: false }
        );
      }
    },
    [basePath, currentYearMonth, router]
  );

  // Single optimized endpoint: returns classes, selectedClass, students, month records, and SQL-aggregated summaryCounts
  const currentTenantId = useAppStore(store => store.currentTenantId);
  const currentUser = useAppStore(store => store.currentUser);
  const includeSummary = !periodMode && layout === "daily" && activeTab === "summary" ? "1" : "0";
  const { data: registerData, isLoading, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ["attendance-register-bundle", classSlug, currentYearMonth, includeSummary, currentTenantId, currentUser?.id, periodMode],
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams();
      if (classSlug) params.set("classSlug", classSlug);
      params.set("month", currentYearMonth);
      if (includeSummary === "1") params.set("includeSummary", "1");
      const res = await apiFetch(`/api/attendance/register?${params.toString()}`, { signal });
      if (!res.ok) {
        throw new Error("Could not load the attendance register.");
      }
      return res.json();
    },
    // Preserve this class header while fetching the other panel. Never reuse another class or month.
    placeholderData: (previous, query) => {
      const key = query?.queryKey;
      if (!previous || key?.[1] !== classSlug || key[2] !== currentYearMonth || key[4] !== currentTenantId || key[5] !== currentUser?.id || key[6] !== periodMode) return undefined;
      return { classes: previous.classes, selectedClass: previous.selectedClass };
    },
    staleTime: 10_000,
  });

  const classes: ClassItem[] = useMemo(
    () => registerData?.classes ?? [],
    [registerData?.classes]
  );

  const selectedClass: ClassItem | null = useMemo(() => {
    if (registerData?.selectedClass) return registerData.selectedClass;
    if (!classSlug) return null;
    return (
      classes.find(
        (c) => c.slug === classSlug || buildClassSlug(c.name, c.section) === classSlug
      ) || null
    );
  }, [registerData, classes, classSlug]);

  if (error) return <ErrorState title="Couldn't load attendance register" message={error.message} onRetry={() => refetch()} retryLabel="Retry" />;
  const byPeriod = registerData?.periodMode ?? periodMode;
  const showPeriods = byPeriod || layout === "period";
  if (classSlug && showPeriods && (isLoading || isPlaceholderData)) return <PeriodRegisterSkeleton />;

  if (classSlug && isLoading && !selectedClass) {
    return (
      <div className="space-y-4">
        {/* Header skeleton */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-20 rounded-full" />
            <Skeleton className="hidden sm:block h-9 w-40 rounded-full" />
          </div>
          <Skeleton className="hidden sm:block h-9 w-32 rounded-full" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-28 sm:w-32 rounded-full" />
            <Skeleton className="size-9 sm:hidden rounded-full" />
            <Skeleton className="hidden sm:block h-8.5 w-20 rounded-full" />
            <Skeleton className="hidden sm:block h-8.5 w-20 rounded-full" />
          </div>
        </div>

        {/* Row 2: Register/Summary + Mobile Month / Desktop Meta */}
        <div className="flex flex-nowrap sm:flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Skeleton className="h-8 sm:h-8.5 w-20 sm:w-24 rounded-full" />
            <Skeleton className="h-8 sm:h-8.5 w-20 sm:w-24 rounded-full" />
          </div>
          <Skeleton className="h-8 w-28 sm:hidden rounded-full shrink-0" />
          <Skeleton className="hidden sm:block h-8.5 w-56 rounded-full" />
        </div>

        {/* Row 3: Desktop controls + Search */}
        <div className="flex items-center justify-between gap-3">
          <div className="hidden sm:flex items-center gap-2">
            <Skeleton className="h-8.5 w-44 rounded-full" />
            <Skeleton className="h-8.5 w-36 rounded-full" />
          </div>
          <Skeleton className="h-8.5 w-full sm:w-64 md:w-72 rounded-full" />
        </div>

        {/* Table card skeleton */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden">
          <div className="px-4 py-3 bg-[#e6f4f1]/60 dark:bg-zinc-900 border-b border-slate-200/80 dark:border-zinc-800 flex items-center gap-4">
            <Skeleton className="h-4 w-6 rounded-full" />
            <Skeleton className="h-4 w-32 rounded-full" />
            <div className="flex-1 flex items-center gap-2 overflow-hidden">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="h-4 w-6 rounded-md shrink-0" />
              ))}
            </div>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-zinc-800/60">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="px-4 py-3 flex items-center gap-4">
                <Skeleton className="h-4 w-6 rounded-full shrink-0" />
                <div className="flex items-center gap-2 w-36 sm:w-44 shrink-0">
                  <Skeleton className="hidden sm:block size-7 rounded-full shrink-0" />
                  <Skeleton className="h-3.5 w-24 sm:w-28 rounded-full" />
                </div>
                <div className="flex-1 flex items-center gap-2 overflow-hidden">
                  {Array.from({ length: 12 }).map((_, j) => (
                    <Skeleton key={j} className="size-6 rounded-md shrink-0" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (classSlug && selectedClass) {
    if (showPeriods) {
      const route = (slug: string, month: string) => {
        const params = new URLSearchParams();
        if (activeTab === "summary") params.set("tab", "summary");
        if (!byPeriod) params.set("registerLayout", "period");
        router.push(`${basePath}/register/${encodeURIComponent(slug)}/${month}${params.size ? "?" + params : ""}`, { scroll: false });
      };
      return <PeriodRegisterView
        key={selectedClass.id + currentYearMonth}
        session={sessionStartDate && sessionEndDate ? sessionStartDate.slice(0,4) + "-" + sessionEndDate.slice(2,4) : undefined}
        month={currentYearMonth} classes={classes} selected={selectedClass}
        days={(registerData?.periodDays ?? []).filter((day: RegisterDay) => day.marked ||
          ((!sessionStartDate || day.date >= sessionStartDate) && (!sessionEndDate || day.date <= sessionEndDate)))}
        students={registerData?.students ?? []} daily={registerData?.records ?? []}
        summary={activeTab === "summary"} onTab={setActiveTab} navigate={route}
        back={() => navigateRegister({ tab: activeTab, classSlug: null })}
        onDaily={!byPeriod ? () => setLayout("daily") : undefined}
      />;
    }
    return (
      <>
      {periodMode && registerData?.periodDates?.length > 0 && (
        <button className="mb-2 rounded-full border px-3 py-2 text-xs font-medium text-brand" onClick={() => setLayout("period")}>
          View period history
        </button>
      )}
      <ClassRegisterView
        key={String(periodMode) + selectedClass.id + currentYearMonth}
        offDates={registerData?.offDates}
        periodDates={registerData?.periodDates}
        classId={selectedClass.id}
        className={selectedClass.name}
        section={selectedClass.section}
        classSlug={selectedClass.slug || classSlug}
        currentYearMonth={currentYearMonth}
        activeTab={activeTab}
        students={registerData?.students ?? []}
        attendanceRecords={registerData?.records ?? []}
        summaryCounts={registerData?.summaryCounts}
        loadingStudents={isLoading || isPlaceholderData}
        loadingAttendance={isLoading || isPlaceholderData}
        sessionStartDate={sessionStartDate}
        sessionEndDate={sessionEndDate}
        onNavigateMonth={(newMonth) =>
          navigateRegister({ tab: activeTab, classSlug, month: newMonth })
        }
        onTabChange={setActiveTab}
        onBack={() =>
          navigateRegister({ tab: activeTab, classSlug: null })
        }
        classes={classes}
        onSelectClass={(slug) =>
          navigateRegister({ tab: activeTab, classSlug: slug, month: currentYearMonth })
        }
        onAttendanceChanged={() => {
          for (const key of ["attendance-day-summary", "class-attendance-day", "teacher-attendance", "attendance-status"]) {
            void queryClient.invalidateQueries({ queryKey: [key] });
          }
          queryClient.invalidateQueries({
            queryKey: ["attendance-register-bundle", classSlug],
          });
        }}
      />
      </>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-200">
      <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
        <div className="justify-self-start">
          <button
            type="button"
            onClick={onBackToAttendance}
            className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <ArrowLeft className="size-3.5 text-brand" />
            <span>Back to Attendance</span>
          </button>
        </div>
        <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
          <span>Class Register</span>
        </div>
        <div className="justify-self-end">
          <span className="inline-flex items-center h-8 px-3 rounded-full text-[11px] font-semibold bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 border border-brand/20">
            {classes.length} classes
          </span>
        </div>
      </div>

      <ClassRegisterList
        classes={classes}
        loading={isLoading}
        onOpenRegister={(cls) =>
          navigateRegister({
            tab: "register",
            classSlug: cls.slug || buildClassSlug(cls.name, cls.section),
            month: currentYearMonth,
          })
        }
        onOpenSummary={(cls) =>
          navigateRegister({
            tab: "summary",
            classSlug: cls.slug || buildClassSlug(cls.name, cls.section),
            month: currentYearMonth,
          })
        }
      />
    </div>
  );
}
