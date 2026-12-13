"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ClassRegisterList, type ClassItem } from "./ClassRegisterList";
import { ClassRegisterView } from "./ClassRegisterView";

interface AttendanceRegisterViewProps {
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
  basePath,
  initialTab,
  routeClassSlug,
  routeMonth,
  onBackToAttendance,
  sessionStartDate,
  sessionEndDate,
}: AttendanceRegisterViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const classSlug = routeClassSlug || searchParams.get("classSlug") || "";
  const activeTab: "register" | "summary" =
    searchParams.get("tab") === "summary" ||
    searchParams.get("view") === "summary" ||
    pathname.includes("/attendance/summary")
      ? "summary"
      : initialTab;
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
  const includeSummary = activeTab === "summary" ? "1" : "0";
  const { data: registerData, isLoading } = useQuery({
    queryKey: ["attendance-register-bundle", classSlug, currentYearMonth, includeSummary],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (classSlug) params.set("classSlug", classSlug);
      params.set("month", currentYearMonth);
      if (includeSummary === "1") params.set("includeSummary", "1");
      const res = await apiFetch(`/api/attendance/register?${params.toString()}`);
      if (!res.ok) {
        return { classes: [], selectedClass: null, students: [], records: [], summaryCounts: {} };
      }
      return res.json();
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
  }, [registerData?.selectedClass, classes, classSlug]);

  if (classSlug && selectedClass) {
    return (
      <ClassRegisterView
        classId={selectedClass.id}
        className={selectedClass.name}
        section={selectedClass.section}
        classSlug={selectedClass.slug || classSlug}
        currentYearMonth={currentYearMonth}
        activeTab={activeTab}
        students={registerData?.students ?? []}
        attendanceRecords={registerData?.records ?? []}
        summaryCounts={registerData?.summaryCounts}
        loadingStudents={isLoading}
        loadingAttendance={isLoading}
        sessionStartDate={sessionStartDate}
        sessionEndDate={sessionEndDate}
        onNavigateMonth={(newMonth) =>
          navigateRegister({ tab: activeTab, classSlug, month: newMonth })
        }
        onTabChange={(tab) =>
          navigateRegister({ tab, classSlug, month: currentYearMonth })
        }
        onBack={() =>
          navigateRegister({ tab: activeTab, classSlug: null })
        }
        classes={classes}
        onSelectClass={(slug) =>
          navigateRegister({ tab: activeTab, classSlug: slug, month: currentYearMonth })
        }
        onAttendanceChanged={() => {
          queryClient.invalidateQueries({
            queryKey: ["attendance-register-bundle", classSlug],
          });
        }}
      />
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
            <ArrowLeft className="size-3.5 text-[#0D9488]" />
            <span>Back to Attendance</span>
          </button>
        </div>
        <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
          <span>Class Register</span>
        </div>
        <div className="justify-self-end">
          <span className="inline-flex items-center h-8 px-3 rounded-full text-[11px] font-semibold bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 border border-[#0D9488]/20">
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
