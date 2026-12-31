"use client";

import { useUrlSearch } from "@/hooks/use-url-search";
import { useState, useMemo, useCallback, useRef } from "react";
import { format } from "date-fns";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CalendarX,
  Users,
  Search,
  UserCheck,
  UserX,
  RotateCcw,
  MessageSquare,
  Check,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch, fetchAllStudents } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { formatSessionDate, isDateOutsideSession } from "./academic-session";

export type DailyAttendanceStatus = "present" | "absent" | "late" | "halfDay" | "leave" | "none";

export interface StudentDailyRow {
  id: string;
  name: string;
  rollNumber: string | number;
  admissionNo: string;
}

// 25 default seed students matching Image 2 & 3
const DEFAULT_SEED_TODAY_STUDENTS: StudentDailyRow[] = [
  { id: "std-1", name: "Ayaan Pillai", rollNumber: "#1", admissionNo: "ADM2026101" },
  { id: "std-2", name: "Ishita Bose", rollNumber: "#3", admissionNo: "ADM2026102" },
  { id: "std-3", name: "Ananya Sharma", rollNumber: "#4", admissionNo: "ADM2026103" },
  { id: "std-4", name: "Aryan Sharma", rollNumber: "#5", admissionNo: "ADM2026104" },
  { id: "std-5", name: "Riya Sheikh", rollNumber: "#6", admissionNo: "ADM2026105" },
  { id: "std-6", name: "Saanvi Das", rollNumber: "#7", admissionNo: "ADM2026106" },
  { id: "std-7", name: "Aanya Bhat", rollNumber: "#8", admissionNo: "ADM2026107" },
  { id: "std-8", name: "Ibrahim Menon", rollNumber: "#9", admissionNo: "ADM2026108" },
  { id: "std-9", name: "Aadhya Ansari", rollNumber: "#10", admissionNo: "ADM2026109" },
  { id: "std-10", name: "Aarush Mukherjee", rollNumber: "#11", admissionNo: "ADM2026110" },
  { id: "std-11", name: "Aditya Tiwari", rollNumber: "#12", admissionNo: "ADM2026111" },
  { id: "std-12", name: "Anika Ansari", rollNumber: "#13", admissionNo: "ADM2026112" },
  { id: "std-13", name: "Anvi Mishra", rollNumber: "#14", admissionNo: "ADM2026113" },
  { id: "std-14", name: "Atharv Kumar", rollNumber: "#15", admissionNo: "ADM2026114" },
  { id: "std-15", name: "Avni Sharma", rollNumber: "#16", admissionNo: "ADM2026115" },
  { id: "std-16", name: "Dev Yadav", rollNumber: "#17", admissionNo: "ADM2026116" },
  { id: "std-17", name: "Farhan Gupta", rollNumber: "#18", admissionNo: "ADM2026117" },
  { id: "std-18", name: "Harsh Sharma", rollNumber: "#19", admissionNo: "ADM2026118" },
  { id: "std-19", name: "Diya Patel", rollNumber: "#20", admissionNo: "ADM2026119" },
  { id: "std-20", name: "Ishaan Gupta", rollNumber: "#21", admissionNo: "ADM2026120" },
  { id: "std-21", name: "Kabir Verma", rollNumber: "#22", admissionNo: "ADM2026121" },
  { id: "std-22", name: "Kavya Singh", rollNumber: "#23", admissionNo: "ADM2026122" },
  { id: "std-23", name: "Meera Reddy", rollNumber: "#24", admissionNo: "ADM2026123" },
  { id: "std-24", name: "Navya Nair", rollNumber: "#25", admissionNo: "ADM2026124" },
  { id: "std-25", name: "Pranav Rao", rollNumber: "#26", admissionNo: "ADM2026125" },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return (name.slice(0, 2) || "ST").toUpperCase();
}

interface ClassDailyAttendanceViewProps {
  classId: string;
  className: string;
  section: string;
  selectedDate: Date;
  /** Whether classId is a real DB class. Mock/placeholder classes must not
   *  load or post attendance against fake ids. */
  isRealClass: boolean;
  /** Academic session range the screen is scoped to; drives the "Outside the
   *  academic session" banner. Omitted when no session carries dates. */
  sessionStart?: string | null;
  sessionEnd?: string | null;
  onBack: () => void;
  onSaved?: () => void;
}

export function ClassDailyAttendanceView({
  classId,
  className,
  section,
  selectedDate,
  isRealClass,
  sessionStart,
  sessionEnd,
  onBack,
  onSaved,
}: ClassDailyAttendanceViewProps) {
  const queryClient = useQueryClient();
  const dateStr = format(selectedDate, "yyyy-MM-dd");
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const isToday = dateStr === todayStr;
  const dayLabel = isToday ? "Today" : format(selectedDate, "EEEE");

  // Outside the session there is nothing to mark, so the screen collapses to a
  // centered notice (matching production) and the roster/attendance fetches are
  // skipped rather than loading a grid the admin can't save to.
  const outsideSession = isDateOutsideSession(dateStr, sessionStart, sessionEnd);

  // The parent resolves the row from the server's class list, so it knows
  // whether this is a real class. Ids are cuid2/seed text (e.g. "cls-3-1-5"),
  // not UUIDs, so format-sniffing here would misclassify every real class.
  const isRealClassId = isRealClass;

  const [search, setSearch] = useUrlSearch();
  // Staged edits: studentId -> DailyAttendanceStatus
  const [unsavedEdits, setUnsavedEdits] = useState<Record<string, DailyAttendanceStatus>>({});
  // Saved edits commit state
  const [savedEdits, setSavedEdits] = useState<Record<string, DailyAttendanceStatus>>({});
  // Optional notes per student: studentId -> string
  const [studentNotes, setStudentNotes] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const saveLockRef = useRef(false);

  // 1. Fetch Students for this class
  const { data: serverStudents = [], isLoading: studentsLoading, error: studentsError, refetch: retryStudents } = useQuery({
    queryKey: ["class-students", classId],
    queryFn: () => fetchAllStudents({ classId, status: "active" }),
    enabled: isRealClassId && !outsideSession,
  });

  const studentsList: StudentDailyRow[] = useMemo(() => {
    if (serverStudents && serverStudents.length > 0) {
      return serverStudents.map((s: any, idx: number) => ({
        id: s.id,
        name: s.name || s.user?.name || `Student ${idx + 1}`,
        rollNumber: s.rollNumber ? `#${s.rollNumber}` : `#${idx + 1}`,
        admissionNo: s.admissionNo || `ADM${2026100 + idx + 1}`,
      }));
    }
    // A real class with no students is genuinely empty — showing the demo seed
    // here made "Save" post fake std-* ids the backend rejects with 403. Only a
    // placeholder class (URL matched no real class) keeps the demo rows.
    return isRealClassId ? [] : DEFAULT_SEED_TODAY_STUDENTS;
  }, [serverStudents, isRealClassId]);

  // 2. Fetch existing attendance for this date
  const { data: attendanceData, error: attendanceError, refetch: retryAttendance, isPending: attendanceLoading } = useQuery({
    queryKey: ["class-attendance-day", classId, dateStr],
    staleTime: 0,
    queryFn: async () => {
      const res = await apiFetch(`/api/attendance?classId=${encodeURIComponent(classId)}&date=${dateStr}&limit=1000`);
      if (!res.ok) throw new Error("Could not load attendance.");
      return res.json();
    },
    enabled: isRealClassId && !outsideSession,
  });

  const savedNotes = useMemo(() => new Map<string, string>(
    attendanceData?.records?.map((r: { studentId: string; note?: string }) => [r.studentId, r.note ?? ""])
  ), [attendanceData]);

  // Base map from server records
  const serverStatusMap = useMemo(() => {
    const map = new Map<string, DailyAttendanceStatus>();
    const records = (attendanceData?.records || []) as any[];
    for (const r of records) {
      if (r.studentId) {
        map.set(r.studentId, r.status as DailyAttendanceStatus);
      }
    }
    return map;
  }, [attendanceData]);

  // Helper to get active status for student
  const getStudentStatus = useCallback(
    (studentId: string): DailyAttendanceStatus => {
      if (unsavedEdits[studentId] !== undefined) {
        return unsavedEdits[studentId];
      }
      if (savedEdits[studentId] !== undefined) {
        return savedEdits[studentId];
      }
      return serverStatusMap.get(studentId) ?? "none";
    },
    [unsavedEdits, savedEdits, serverStatusMap]
  );

  // Check if a student has an unsaved status change
  const isStudentUnsaved = useCallback(
    (studentId: string): boolean => {
      if (studentId in studentNotes && studentNotes[studentId] !== (savedNotes.get(studentId) ?? "") && getStudentStatus(studentId) !== "none") return true;
      if (unsavedEdits[studentId] === undefined) return false;
      const current = unsavedEdits[studentId];
      const baseline = savedEdits[studentId] ?? serverStatusMap.get(studentId) ?? "none";
      return current !== baseline;
    },
    [unsavedEdits, savedEdits, serverStatusMap, studentNotes, savedNotes, getStudentStatus]
  );

  // Number of unsaved students
  const unsavedCount = useMemo(() => {
    let count = 0;
    for (const student of studentsList) {
      if (isStudentUnsaved(student.id)) count++;
    }
    return count;
  }, [studentsList, isStudentUnsaved]);

  // Tally counts across all students
  const tallies = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    let halfDay = 0;
    let leave = 0;
    let unmarked = 0;

    for (const s of studentsList) {
      const st = getStudentStatus(s.id);
      if (st === "present") present++;
      else if (st === "absent") absent++;
      else if (st === "late") late++;
      else if (st === "halfDay") halfDay++;
      else if (st === "leave") leave++;
      else unmarked++;
    }

    const marked = present + absent + late + halfDay + leave;
    return {
      present,
      absent,
      late,
      halfDay,
      leave,
      unmarked,
      marked,
      total: studentsList.length,
    };
  }, [studentsList, getStudentStatus]);

  // Handle single student status selection
  const handleSelectStatus = (studentId: string, status: DailyAttendanceStatus) => {
    setUnsavedEdits((prev) => {
      const current = getStudentStatus(studentId);
      const next = { ...prev };
      if (current === status) delete next[studentId];
      else next[studentId] = status;
      return next;
    });
  };

  // Quick Action: Mark all present
  const handleMarkAllPresent = () => {
    const edits: Record<string, DailyAttendanceStatus> = {};
    for (const s of studentsList) {
      edits[s.id] = "present";
    }
    setUnsavedEdits(edits);
    toast.info("Marked all students as Present", {
      icon: <UserCheck className="size-4 text-emerald-600" />,
    });
  };

  // Quick Action: Mark all absent
  const handleMarkAllAbsent = () => {
    const edits: Record<string, DailyAttendanceStatus> = {};
    for (const s of studentsList) {
      edits[s.id] = "absent";
    }
    setUnsavedEdits(edits);
    toast.info("Marked all students as Absent", {
      icon: <UserX className="size-4 text-rose-600" />,
    });
  };

  // Quick Action: Reset
  const handleReset = () => {
    setUnsavedEdits({});
    setStudentNotes({});
    toast.info("Reset attendance changes", {
      icon: <RotateCcw className="size-4 text-slate-500" />,
    });
  };

  // Save all changes with transition lock (matching Image 3)
  const handleSaveAll = useCallback(async () => {
    if (saveLockRef.current || isSaving || unsavedCount === 0) return;
    saveLockRef.current = true;
    setIsSaving(true);

    try {
      const recordsToSave: Array<{ studentId: string; status: string; note?: string }> = [];
      for (const { id: studentId } of studentsList) {
        if (!isStudentUnsaved(studentId)) continue;
        const status = getStudentStatus(studentId);
        if (status !== "none") {
          recordsToSave.push({
            studentId,
            status,
            note: studentNotes[studentId],
          });
        }
      }

      if (!isRealClassId) {
        // Mock/placeholder class: nothing to persist. Say so instead of
        // claiming a save that never reaches the database.
        toast.info("Demo class — changes are not saved");
        return;
      }

      const res = await apiFetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId,
          date: dateStr,
          records: recordsToSave,
        }),
      });
      if (!res.ok) {
        const msg = await res.json().then((b: any) => b?.error).catch(() => null);
        throw new Error(msg || `Server responded ${res.status}`);
      }

      // Commit to local saved state only after the server confirms the write
      setSavedEdits((prev) => ({
        ...prev,
        ...unsavedEdits,
      }));
      setUnsavedEdits({});

      toast.success(`Successfully saved ${recordsToSave.length} attendance records`);

      // Invalidate queries so dashboard and Today screen update
      await queryClient.invalidateQueries({ queryKey: ["class-attendance-day", classId] });
      setStudentNotes({});
      for (const key of ["attendance-register-bundle", "attendance-status", "teacher-attendance"]) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
      queryClient.invalidateQueries({ queryKey: ["attendance-command-center"] });
      queryClient.invalidateQueries({ queryKey: ["classes"] });

      onSaved?.();
    } catch (err) {
      console.error("Save daily attendance error:", err);
      toast.error(err instanceof Error ? err.message : "Failed to save changes. Please try again.");
    } finally {
      saveLockRef.current = false;
      setIsSaving(false);
    }
  }, [classId, dateStr, unsavedEdits, studentNotes, unsavedCount, isSaving, isRealClassId, queryClient, onSaved, studentsList, isStudentUnsaved, getStudentStatus]);

  // Filter students by search
  const filteredStudents = useMemo(() => {
    if (!search.trim()) return studentsList;
    const q = search.toLowerCase().trim();
    return studentsList.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        String(s.rollNumber).toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q)
    );
  }, [studentsList, search]);

  const classTitle = `${className}${section ? ` - ${section}` : ""}`;

  if (outsideSession) {
    return (
      <div className="flex min-h-[calc(100vh-56px-32px)] flex-col items-center justify-center px-4 py-10 text-center lg:min-h-[calc(100vh-56px-48px)]">
        <span className="grid size-14 place-items-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
          <CalendarX className="size-7" />
        </span>
        <h2 className="mt-5 text-[17px] font-bold tracking-tight text-slate-900 dark:text-zinc-50">
          {formatSessionDate(dateStr)} is outside the academic session
        </h2>
        <p className="mt-1.5 max-w-md text-[13px] text-slate-500 dark:text-zinc-400">
          Attendance can only be recorded between {formatSessionDate(sessionStart!)} and{" "}
          {formatSessionDate(sessionEnd!)}.
        </p>
        <Button
          type="button"
          onClick={onBack}
          className="mt-5 h-9 gap-1.5 rounded-lg bg-brand px-4 text-xs font-semibold text-brand-foreground shadow-xs transition-colors hover:bg-brand/90 cursor-pointer"
        >
          <span>Back to today</span>
          <ArrowUpRight className="size-3.5" />
        </Button>
      </div>
    );
  }

  if (studentsError || attendanceError) {
    return (
      <ErrorState
        title="Couldn't load the class register"
        message="Something went wrong while loading students or attendance records."
        onBack={onBack}
        onRetry={() => { void retryStudents(); void retryAttendance(); }}
      />
    );
  }
  if (isRealClassId && (studentsLoading || attendanceLoading)) {
    return (
      <div
        role="status"
        aria-label="Loading attendance"
        className="flex flex-col min-h-[calc(100vh-56px-32px)] lg:min-h-[calc(100vh-56px-48px)] space-y-4 pt-1"
      >
        {/* Header skeleton: Back (left), Class badge (center), Date pill (right) */}
        <div className="flex items-center justify-between gap-2 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <Skeleton className="h-9 w-20 rounded-full" />
          <Skeleton className="h-9 w-36 rounded-full mx-auto hidden lg:block" />
          <Skeleton className="h-9 w-36 rounded-full ml-auto" />
        </div>

        {/* Mobile class badge */}
        <Skeleton className="h-9 w-40 rounded-full lg:hidden" />

        {/* Summary / Toolbar skeleton */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Skeleton className="h-10 w-full sm:w-72 rounded-full" />
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Skeleton className="h-9 flex-1 sm:flex-none sm:w-28 rounded-full" />
            <Skeleton className="h-9 flex-1 sm:flex-none sm:w-28 rounded-full" />
          </div>
        </div>

        {/* Student marking list card skeleton */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card overflow-hidden">
          <div className="hidden sm:flex items-center justify-between px-5 h-11 border-b border-slate-100 dark:border-zinc-800">
            <Skeleton className="h-3 w-20 rounded-full" />
            <Skeleton className="h-3 w-24 rounded-full" />
          </div>
          <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <Skeleton className="hidden sm:block h-3.5 w-6 rounded-full shrink-0" />
                  <Skeleton className="size-9 rounded-full shrink-0" />
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <Skeleton className="h-4 w-36 max-w-full rounded-full" />
                    <Skeleton className="h-3 w-20 rounded-full" />
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Skeleton className="h-8 w-10 sm:w-20 rounded-full" />
                  <Skeleton className="h-8 w-10 sm:w-20 rounded-full" />
                  <Skeleton className="h-8 w-10 sm:w-16 rounded-full hidden sm:block" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-56px-32px)] lg:min-h-[calc(100vh-56px-48px)] space-y-4">
      {/* Upper content */}
      <div className="space-y-4 flex-1">
        {/* 1. Header: Back + unsaved (left), Class badge (center), Date & Marked pill (right) */}
        <div className="flex flex-col lg:grid lg:grid-cols-[1fr_auto_1fr] items-stretch lg:items-center gap-2 lg:gap-2.5 pt-1">
          <div className="flex items-center justify-between gap-2 lg:contents">
            <div className="flex flex-wrap items-center justify-start gap-2">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer group"
              >
                <ArrowLeft className="size-3.5 text-brand dark:text-blue-400 transition-transform group-hover:-translate-x-0.5" />
                <span>Back</span>
              </button>
              {unsavedCount > 0 && (
                <span className="inline-flex h-9 items-center px-3 rounded-full text-[11.5px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50">
                  {unsavedCount} unsaved
                </span>
              )}
            </div>

            <div className="flex items-center justify-end lg:justify-center">
              <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
                <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300">
                  <Users className="size-3.5" />
                </span>
                <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-100 whitespace-nowrap">
                  {classTitle}
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-start lg:justify-end gap-2">
            <div className="inline-flex w-full sm:w-auto h-9 items-center justify-between sm:justify-start gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
              <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                {tallies.marked} of {tallies.total} marked
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-zinc-700">·</span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5 text-[#0D9488] shrink-0" />
                <span className="text-xs font-semibold text-slate-700 dark:text-zinc-200 whitespace-nowrap">
                  {format(selectedDate, "MMM d, yyyy")}
                </span>
                <span className="rounded-full bg-[#E6F4F1] dark:bg-teal-950/50 px-2 py-0.5 text-[11px] font-semibold text-[#0D9488] dark:text-teal-300 whitespace-nowrap">
                  {dayLabel}
                </span>
              </span>
            </div>
          </div>
        </div>

      {/* 2. Controls Row: Mark all present, Mark all absent, Reset & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-3 pt-0.5 sm:pt-1">
        {/* Left Quick Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5 md:pb-0 md:flex-wrap">
          {/* Mark all present */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleMarkAllPresent}
            className="h-8.5 px-3 sm:px-3.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 text-xs font-medium gap-1.5 shadow-2xs shrink-0 whitespace-nowrap cursor-pointer"
          >
            <span className="size-1.5 rounded-full bg-emerald-500 inline-block" />
            <UserCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            Mark all present
          </Button>

          {/* Mark all absent */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleMarkAllAbsent}
            className="h-8.5 px-3 sm:px-3.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 text-xs font-medium gap-1.5 shadow-2xs shrink-0 whitespace-nowrap cursor-pointer"
          >
            <span className="size-1.5 rounded-full bg-rose-500 inline-block" />
            <UserX className="size-3.5 text-rose-600 dark:text-rose-400" />
            Mark all absent
          </Button>

          {/* Reset */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="h-8.5 px-3 sm:px-3.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 text-xs font-medium gap-1.5 shadow-2xs shrink-0 whitespace-nowrap cursor-pointer"
          >
            <span className="size-1.5 rounded-full bg-slate-400 inline-block" />
            <RotateCcw className="size-3 text-slate-500 dark:text-zinc-400" />
            Reset
          </Button>
        </div>

        {/* Right Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 dark:text-zinc-500 pointer-events-none" />
          <Input
            type="text"
            placeholder="Search by name, roll, or admission no."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-9 h-8.5 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs shadow-2xs focus-visible:ring-brand"
          />
          {search.length > 0 && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex size-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 3. Mobile Attendance Cards (< md) */}
      <div className="md:hidden space-y-2.5">
        {filteredStudents.length === 0 ? (
          <div className="bg-white dark:bg-zinc-950 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 py-12 text-center text-xs text-slate-500 dark:text-zinc-400">
            No students found matching "{search}"
          </div>
        ) : (
          filteredStudents.map((student) => {
            const currentStatus = getStudentStatus(student.id);
            const isUnsaved = isStudentUnsaved(student.id);
            const initials = getInitials(student.name);
            const statusOptions: Array<{
              key: DailyAttendanceStatus;
              short: string;
              title: string;
              activeClass: string;
            }> = [
              {
                key: "present",
                short: "P",
                title: "Present",
                activeClass:
                  "bg-emerald-50 text-emerald-700 border-2 border-emerald-500/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500",
              },
              {
                key: "absent",
                short: "A",
                title: "Absent",
                activeClass:
                  "bg-rose-50 text-rose-700 border-2 border-rose-500/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-500",
              },
              {
                key: "late",
                short: "L",
                title: "Late",
                activeClass:
                  "bg-amber-50 text-amber-700 border-2 border-amber-500/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-500",
              },
              {
                key: "halfDay",
                short: "½",
                title: "Half Day",
                activeClass:
                  "bg-blue-50 text-blue-700 border-2 border-blue-500/80 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-500",
              },
              {
                key: "leave",
                short: "LV",
                title: "Leave",
                activeClass:
                  "bg-purple-50 text-purple-700 border-2 border-purple-500/80 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-500",
              },
            ];

            return (
              <div
                key={student.id}
                className="bg-white dark:bg-zinc-950 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 p-3.5 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="size-9 rounded-full bg-teal-50 dark:bg-teal-950/50 border border-teal-100 dark:border-teal-900/60 text-[#0d9488] font-bold text-xs flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-slate-900 dark:text-zinc-100 truncate">
                          {student.name}
                        </span>
                        {isUnsaved && (
                          <span
                            className="size-2 rounded-full bg-amber-500 shrink-0 inline-block"
                            title="Unsaved change"
                          />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 dark:text-zinc-500 truncate">
                        Roll {student.rollNumber} · {student.admissionNo}
                      </p>
                    </div>
                  </div>

                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className={cn(
                          "size-8 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 shrink-0 cursor-pointer",
                          (studentNotes[student.id] ?? savedNotes.get(student.id)) && "text-[#0d9488] dark:text-[#0d9488]"
                        )}
                        title={(studentNotes[student.id] ?? savedNotes.get(student.id)) ? "View/edit note" : "Add note"}
                      >
                        <MessageSquare className="size-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-64 p-3 space-y-2">
                      <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                        Note for {student.name}
                      </span>
                      <textarea
                        rows={3}
                        value={studentNotes[student.id] ?? savedNotes.get(student.id) ?? ""}
                        onChange={(e) =>
                          setStudentNotes((prev) => ({
                            ...prev,
                            [student.id]: e.target.value,
                          }))
                        }
                        placeholder="Reason for absence or remark..."
                        className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-brand"
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {statusOptions.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSelectStatus(student.id, opt.key)}
                      title={opt.title}
                      className={cn(
                        "h-9 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center select-none shadow-2xs",
                        currentStatus === opt.key
                          ? opt.activeClass
                          : "bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/80"
                      )}
                    >
                      {opt.short}
                    </button>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 3. Students Daily Attendance Table (Desktop >= md) */}
      <div className="hidden md:flex bg-white dark:bg-zinc-950 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 shadow-xs overflow-hidden flex-col">
        <div className="no-scrollbar overflow-x-auto relative">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-20">
              <tr className="border-b border-slate-100 dark:border-zinc-800/80 bg-slate-50/95 dark:bg-zinc-900/95 backdrop-blur-xs">
                <th className="pl-6 py-3.5 text-[11px] font-semibold tracking-wider text-slate-500 dark:text-zinc-400 uppercase w-2/5">
                  STUDENT
                </th>
                <th className="px-4 py-3.5 text-[11px] font-semibold tracking-wider text-slate-500 dark:text-zinc-400 uppercase w-24">
                  ROLL
                </th>
                <th className="px-4 py-3.5 text-[11px] font-semibold tracking-wider text-slate-500 dark:text-zinc-400 uppercase">
                  STATUS
                </th>
                <th className="pr-6 py-3.5 text-right text-[11px] font-semibold tracking-wider text-slate-500 dark:text-zinc-400 uppercase w-20">
                  NOTE
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-xs text-slate-500 dark:text-zinc-400">
                    No students found matching "{search}"
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const currentStatus = getStudentStatus(student.id);
                  const isUnsaved = isStudentUnsaved(student.id);
                  const initials = getInitials(student.name);

                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-zinc-900/40 transition-colors"
                    >
                      {/* STUDENT: Avatar + Name + Dot + Admission */}
                      <td className="pl-6 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="size-9 rounded-full bg-teal-50 dark:bg-teal-950/50 border border-teal-100 dark:border-teal-900/60 text-[#0d9488] font-bold text-xs flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-medium text-slate-900 dark:text-zinc-100">
                                {student.name}
                              </span>
                              {isUnsaved && (
                                <span
                                  className="size-2 rounded-full bg-amber-500 shrink-0 inline-block shadow-xs"
                                  title="Unsaved change"
                                />
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 dark:text-zinc-500">
                              {student.admissionNo}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* ROLL */}
                      <td className="px-4 py-3 whitespace-nowrap text-xs font-medium text-slate-500 dark:text-zinc-400">
                        {student.rollNumber}
                      </td>

                      {/* STATUS: Separate boxed buttons with gaps [P] [A] [L] [½] [LV] matching user image */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {/* P (Present) */}
                          <button
                            type="button"
                            onClick={() => handleSelectStatus(student.id, "present")}
                            className={cn(
                              "size-8 rounded-lg text-[13px] font-semibold transition-all cursor-pointer flex items-center justify-center select-none shadow-2xs",
                              currentStatus === "present"
                                ? "bg-emerald-50 text-emerald-700 border-2 border-emerald-500/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500"
                                : "bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/80 hover:border-slate-300"
                            )}
                            title="Present"
                          >
                            P
                          </button>

                          {/* A (Absent) */}
                          <button
                            type="button"
                            onClick={() => handleSelectStatus(student.id, "absent")}
                            className={cn(
                              "size-8 rounded-lg text-[13px] font-semibold transition-all cursor-pointer flex items-center justify-center select-none shadow-2xs",
                              currentStatus === "absent"
                                ? "bg-rose-50 text-rose-700 border-2 border-rose-500/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-500"
                                : "bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/80 hover:border-slate-300"
                            )}
                            title="Absent"
                          >
                            A
                          </button>

                          {/* L (Late) */}
                          <button
                            type="button"
                            onClick={() => handleSelectStatus(student.id, "late")}
                            className={cn(
                              "size-8 rounded-lg text-[13px] font-semibold transition-all cursor-pointer flex items-center justify-center select-none shadow-2xs",
                              currentStatus === "late"
                                ? "bg-amber-50 text-amber-700 border-2 border-amber-500/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-500"
                                : "bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/80 hover:border-slate-300"
                            )}
                            title="Late"
                          >
                            L
                          </button>

                          {/* ½ (Half Day) */}
                          <button
                            type="button"
                            onClick={() => handleSelectStatus(student.id, "halfDay")}
                            className={cn(
                              "size-8 rounded-lg text-[13px] font-semibold transition-all cursor-pointer flex items-center justify-center select-none shadow-2xs",
                              currentStatus === "halfDay"
                                ? "bg-blue-50 text-blue-700 border-2 border-blue-500/80 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-500"
                                : "bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/80 hover:border-slate-300"
                            )}
                            title="Half Day"
                          >
                            ½
                          </button>

                          {/* LV (Leave) */}
                          <button
                            type="button"
                            onClick={() => handleSelectStatus(student.id, "leave")}
                            className={cn(
                              "h-8 px-2.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer flex items-center justify-center select-none shadow-2xs",
                              currentStatus === "leave"
                                ? "bg-purple-50 text-purple-700 border-2 border-purple-500/80 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-500"
                                : "bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/80 hover:border-slate-300"
                            )}
                            title="Leave"
                          >
                            LV
                          </button>
                        </div>
                      </td>

                      {/* NOTE: Note icon button with Popover */}
                      <td className="pr-6 py-3 whitespace-nowrap text-right">
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className={cn(
                                "size-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer",
                                (studentNotes[student.id] ?? savedNotes.get(student.id)) && "text-[#0d9488] dark:text-[#0d9488]"
                              )}
                              title={(studentNotes[student.id] ?? savedNotes.get(student.id)) ? "View/edit note" : "Add note"}
                            >
                              <MessageSquare className="size-4" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent align="end" className="w-64 p-3 space-y-2">
                            <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                              Note for {student.name}
                            </span>
                            <textarea
                              rows={3}
                              value={studentNotes[student.id] ?? savedNotes.get(student.id) ?? ""}
                              onChange={(e) =>
                                setStudentNotes((prev) => ({
                                  ...prev,
                                  [student.id]: e.target.value,
                                }))
                              }
                              placeholder="Reason for absence or remark..."
                              className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-brand"
                            />
                          </PopoverContent>
                        </Popover>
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

      {/* 4. Floating bottom capsule */}
      <div className="sticky bottom-2 z-30 mx-auto w-full sm:w-fit max-w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-1.5 sm:gap-3 rounded-2xl sm:rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md p-2 sm:px-3 sm:py-2 shadow-lg">
        {/* Left Status counts */}
        <div className="flex items-center justify-center gap-2 sm:gap-2.5 min-w-0">
          {/* If all unmarked */}
          {tallies.marked === 0 ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] sm:text-xs font-medium text-slate-500 dark:text-zinc-400">
              <span className="size-1.5 rounded-full bg-slate-400 inline-block" />
              <span>— {tallies.unmarked}</span>
            </div>
          ) : (
            <div className="inline-flex w-full sm:w-auto flex-wrap sm:flex-nowrap items-center justify-center gap-x-2 gap-y-0.5 sm:gap-2.5 px-2.5 sm:px-3 py-1 rounded-xl sm:rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] sm:text-xs font-medium text-slate-600 dark:text-zinc-300 tabular-nums">
              <div className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-emerald-500 inline-block" />
                <span className="font-semibold text-slate-700 dark:text-zinc-200">Present {tallies.present}</span>
              </div>

              {tallies.absent > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-rose-500 inline-block" />
                  <span>Absent {tallies.absent}</span>
                </div>
              )}

              {tallies.late > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-amber-500 inline-block" />
                  <span>Late {tallies.late}</span>
                </div>
              )}

              {tallies.halfDay > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-blue-500 inline-block" />
                  <span>Half Day {tallies.halfDay}</span>
                </div>
              )}

              {tallies.leave > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-purple-500 inline-block" />
                  <span>Leave {tallies.leave}</span>
                </div>
              )}

              {tallies.unmarked > 0 && (
                <div className="flex items-center gap-1.5 text-slate-400 dark:text-zinc-500">
                  <span className="size-1.5 rounded-full bg-slate-300 dark:bg-zinc-700 inline-block" />
                  <span>— {tallies.unmarked}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Save / Saved button */}
        <div className="w-full sm:w-auto shrink-0">
          {unsavedCount === 0 ? (
            <div className="inline-flex w-full sm:w-auto h-8 sm:h-8.5 items-center justify-center gap-1.5 px-3.5 sm:px-4 rounded-full text-[11px] sm:text-xs font-semibold bg-[#4ca69a] text-white select-none cursor-default shadow-xs whitespace-nowrap">
              <Check className="size-3.5 shrink-0" />
              <span>All saved</span>
            </div>
          ) : (
            <Button
              type="button"
              size="sm"
              disabled={isSaving}
              onClick={handleSaveAll}
              className="w-full sm:w-auto h-8 sm:h-8.5 px-3.5 sm:px-4 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground text-[11px] sm:text-xs font-semibold gap-1.5 shadow-xs transition-all cursor-pointer whitespace-nowrap"
            >
              <Check className="size-3.5" />
              <span>{isSaving ? "Saving..." : `Save ${unsavedCount} ${unsavedCount === 1 ? "change" : "changes"}`}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
