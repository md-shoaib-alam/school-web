"use client";

import { useUrlSearch } from "@/hooks/use-url-search";
import { api, fetchAllStudents } from "@/lib/api";
import { useAttendanceSettings } from "../../settings";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AttendancePicker } from "./picker";
import { FixedDock } from "@/components/shared/fixed-dock";
import { ErrorState } from "@/components/shared/error-state";
import {
  AlertCircle,
  CalendarDays,
  Save,
  CheckCircle,
  Users,
  UserCheck,
  UserX,
  Clock,
  CheckCircle2,
  PenLine,
  Loader2,
  WifiOff,
  Send,
  Check,
  ArrowLeft,
  Search,
  X,
  RotateCcw,
  MessageSquare,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { DatePicker } from "@/components/ui/date-picker";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

// ─── Types ────────────────────────────────────────────────────

interface ClassInfo {
  id: string;
  name: string;
  section: string;
  studentCount: number;
}

interface StudentInfo {
  id: string;
  name: string;
  rollNumber: string;
  className: string;
  classId: string;
  gender: string;
}

type AttendanceStatus = "present" | "absent" | "late" | "halfDay" | "leave" | "unmarked";

interface AttendanceRecord {
  studentId: string;
  status: AttendanceStatus;
  note?: string;
}

const STATUS_OPTIONS: Array<{
  key: Exclude<AttendanceStatus, "unmarked">;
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

// ─── Helpers ──────────────────────────────────────────────────

const getStatusBg = (status: AttendanceStatus) => {
  switch (status) {
    case "present":
      return "bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/50 dark:border-emerald-900/30";
    case "absent":
      return "bg-red-50/40 dark:bg-red-950/20 border-red-200/50 dark:border-red-900/30";
    default:
      return "bg-card border-border hover:bg-muted/30";
  }
};

const getStatusIcon = (status: AttendanceStatus) => {
  switch (status) {
    case "present":
      return <UserCheck className="size-3.5" />;
    case "absent":
      return <UserX className="size-3.5" />;
    default:
      return null;
  }
};

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

// ─── Query keys ───────────────────────────────────────────────

const studentsKey = (classId: string) => ["teacher-students", classId] as const;
type PeriodSlot = { periodNumber: number; timetableId: string; marked: number; lessonVersion: string; subjectName: string | null; teacherName: string | null; startTime: string | null; endTime: string | null };

const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const DEFAULT_WORKING_DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

// ─── Component ────────────────────────────────────────────────

export function TeacherAttendance({ initialClassId = "", initialDate, onBack }: {
  initialClassId?: string;
  initialDate?: string;
  onBack?: () => void;
} = {}) {
  const queryClient = useQueryClient();
  const userId = useAppStore(state => state.currentUser?.id);
  const [selectedClassId, setSelectedClassId] = useState<string>(initialClassId);
  const [date, setDate] = useState(() => {
    if (initialDate) return initialDate;
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });
  const currentTenantId = useAppStore((s) => s.currentTenantId);
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const [selectedPeriod, setSelectedPeriod] = useState(1);
  const [mode, setMode] = useState<"pick" | "mark">(initialClassId ? "mark" : "pick");
  const [search, setSearch] = useUrlSearch();
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const { data: attendanceSettings, error: settingsError, refetch: retrySettings } = useAttendanceSettings(currentTenantId);
  const isPeriodMode = attendanceSettings?.mode === "period";
  const statusOptions = isPeriodMode ? STATUS_OPTIONS.filter(option => option.key !== "halfDay") : STATUS_OPTIONS;
  const { data: workingDays = DEFAULT_WORKING_DAYS } = useQuery<string[]>({
    queryKey: ["working-days", currentTenantId],
    queryFn: async () => {
      const res = await api.get<any>(`/tenant-settings?tenantId=${currentTenantId}`);
      return res.workingDays || DEFAULT_WORKING_DAYS;
    },
    enabled: !!currentTenantId,
    staleTime: 5 * 60 * 1000,
  });

  const disableFutureDates = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return (candidate: Date) => {
      const day = new Date(candidate);
      day.setHours(0, 0, 0, 0);
      if (day > today) return true;
      return !workingDays.includes(DAY_NAMES[day.getDay()]);
    };
  }, [workingDays]);

  const isWorkingDay = useMemo(
    () => workingDays.includes(DAY_NAMES[new Date(`${date}T00:00:00Z`).getUTCDay()]),
    [date, workingDays]
  );

  // ── Fetch classes ──────────────────────────────────────────

  const { data: classes = [], isPending: classesLoading, error: classesError, refetch: retryClasses } = useQuery({
    queryKey: ["attendance-classes", currentTenantId, userId, attendanceSettings?.teacherClassScope],
    queryFn: () => api.get<ClassInfo[]>("/classes/teaching"),
    enabled: !!attendanceSettings && mode === "mark",
    staleTime: 0,
  });
  const activeClassId = selectedClassId || classes[0]?.id || "";
  const { data: slotData, error: slotError, refetch: retrySlots } = useQuery({
    queryKey: ["attendance-slots", currentTenantId, userId, activeClassId, date],
    queryFn: () => api.get<{ periods: PeriodSlot[] }>(`/period-attendance/slots?classId=${encodeURIComponent(activeClassId)}&date=${date}`),
    enabled: isPeriodMode && !!activeClassId && mode === "mark",
    staleTime: 0,
  });
  const selectedSlot = isPeriodMode ? slotData?.periods.find(slot => slot.periodNumber === selectedPeriod) ?? slotData?.periods[0] : undefined;
  const periodNumber = selectedSlot?.periodNumber ?? 0;
  const showRoster = !isPeriodMode || (!!selectedSlot && !slotError);
  const activeAttendanceKey = ["teacher-attendance", currentTenantId, userId, activeClassId, date, periodNumber, selectedSlot?.lessonVersion] as const;
  const viewKey = JSON.stringify(activeAttendanceKey);

  // ── Fetch students for selected class ─────────────────────

  const { data: students = [], isLoading: studentsLoading, error: studentsError, refetch: retryStudents } = useQuery({
    queryKey: studentsKey(activeClassId),
    queryFn: async () => {
      // Paginates internally — the server caps a page at 100 students.
      const data = await fetchAllStudents({ classId: activeClassId, status: "active" });
      return data as StudentInfo[];
    },
    enabled: !!activeClassId && mode === "mark",
    staleTime: 5 * 60 * 1000,
  });

  // ── Fetch existing attendance for class + date ─────────────

  const { data: existingAttendance = [], isPending: attendanceLoading, error: attendanceError, refetch: retryAttendance } = useQuery({
    queryKey: activeAttendanceKey,
    queryFn: async () => {
      const endpoint = isPeriodMode ? `/period-attendance?periodNumber=${periodNumber}&` : "/attendance?";
      const res = await api.get<{ records: AttendanceRecord[] }>(`${endpoint}classId=${encodeURIComponent(activeClassId)}&date=${date}&limit=1000`);
      return res.records;
    },
    enabled: !!activeClassId && !!attendanceSettings && showRoster && mode === "mark",
    staleTime: 0,
  });

  // ── Derive records from students + existing attendance ─────
  // This is the "source of truth" for display; mutations optimistically patch it.
  
  // Memoize the heavy work of merging datasets (only recalculates on network sync)
  const serverRecords = useMemo((): AttendanceRecord[] => {
    const list = Array.isArray(existingAttendance) ? existingAttendance : [];
    // Build O(1) lookup map for maximum scaling
    const statusMap = new Map<string, AttendanceRecord>();
    list.forEach((a) => {
      if (a?.studentId) statusMap.set(a.studentId, a);
    });

    return students.map((s) => ({
      studentId: s.id,
      status: statusMap.get(s.id)?.status ?? "unmarked",
      note: statusMap.get(s.id)?.note,
    }));
  }, [students, existingAttendance]);

  // Local overrides - applied on top of server data for instant feel
  const [localOverrides, setLocalOverrides] = useState<
    Record<string, AttendanceStatus>
  >({});
  const [studentNotes, setStudentNotes] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<number>(() => Date.now() - 39000);
  const [timeAgoText, setTimeAgoText] = useState("just now");
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== "undefined" ? navigator.onLine : true));

  // Online / offline detector
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Time ago updater
  useEffect(() => {
    const updateTimeAgo = () => {
      const diffSec = Math.max(0, Math.round((Date.now() - lastSavedTime) / 1000));
      if (diffSec < 5) {
        setTimeAgoText("just now");
      } else if (diffSec < 60) {
        setTimeAgoText(`${diffSec}s ago`);
      } else {
        const mins = Math.round(diffSec / 60);
        setTimeAgoText(`${mins} min ago`);
      }
    };

    updateTimeAgo();
    const interval = setInterval(updateTimeAgo, 5000);
    return () => clearInterval(interval);
  }, [lastSavedTime]);

  // Adjust/Reset overrides when class or date changes during rendering (prevents set-state-in-effect and extra cycles)
  const [previousViewKey, setPreviousViewKey] = useState(viewKey);
  if (previousViewKey !== viewKey) {
    setLocalOverrides({});
    setStudentNotes({});
    setSaved(false);
    setSubmitted(false);
    setPreviousViewKey(viewKey);
  }

  // Combine server record truth with user pending interactions
  const records = useMemo((): AttendanceRecord[] => {
    return serverRecords.map((r) => ({
      ...r,
      status: localOverrides[r.studentId] ?? r.status,
    }));
  }, [serverRecords, localOverrides]);

  // ── Update a single student ────────────────────────────────

  const updateRecord = (studentId: string, status: AttendanceStatus) => {
    if (saveMutation.isPending || attendanceLoading || attendanceError) return;
    setLocalOverrides(prev => {
      const next = { ...prev };
      if (status === "unmarked" || status === serverRecords.find(row => row.studentId === studentId)?.status) delete next[studentId];
      else next[studentId] = status;
      return next;
    });
    setSaved(false);
    setSubmitted(false);
  };

  const markAll = (status: AttendanceStatus) => {
    if (saveMutation.isPending || attendanceLoading || attendanceError) return;
    const overrides: Record<string, AttendanceStatus> = {};
    for (const row of serverRecords) if (row.status !== status) overrides[row.studentId] = status;
    setLocalOverrides(overrides);
    setSaved(false);
    setSubmitted(false);
  };

  // ── Save mutation ──────────────────────────────────────────

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payloadRecords = records
        .filter((r) => r.status !== "unmarked" && (r.studentId in localOverrides || r.studentId in studentNotes))
        .map((r) => ({
          studentId: r.studentId,
          status: r.status,
          ...(!isPeriodMode && r.studentId in studentNotes ? { note: studentNotes[r.studentId] } : {}),
        }));
      if (isPeriodMode && !selectedSlot) throw new Error("Select a scheduled lesson.");
      await api.post(isPeriodMode ? "/period-attendance" : "/attendance", {
        classId: activeClassId,
        date,
        records: payloadRecords,
        ...(selectedSlot ? { periodNumber, timetableId: selectedSlot.timetableId, lessonVersion: selectedSlot.lessonVersion } : {}),
      });
      return { queryKey: activeAttendanceKey, viewKey, records: payloadRecords };
    },
    onSuccess: (result) => {
      queryClient.setQueryData<AttendanceRecord[]>(result.queryKey, previous => {
        const byStudent = new Map(previous?.map(row => [row.studentId, row]));
        for (const record of result.records) byStudent.set(record.studentId, { ...byStudent.get(record.studentId), ...record });
        return Array.from(byStudent.values());
      });
      queryClient.invalidateQueries({ queryKey: result.queryKey });
      if (isPeriodMode) void retrySlots();
      for (const key of ["attendance", "attendance-status", "attendance-day-summary", "class-attendance-day", "attendance-register-bundle"]) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
      if (result.viewKey === viewKey) {
        setSaved(true);
        setSubmitted(true);
        setLastSavedTime(Date.now());
        setStudentNotes({});
        setLocalOverrides({});
      }
      toast.success("Attendance saved!");
    },
    onError: (error: Error) => {
      if (isPeriodMode && (error as Error & { status?: number }).status === 409) void retrySlots();
      toast.error(error.message || "Failed to save attendance. Please try again.");
      queryClient.invalidateQueries({ queryKey: ["attendance-settings", currentTenantId] });
    },
  });

  // ── Stats ──────────────────────────────────────────────────

  const presentCount = records.filter((r) => r.status === "present").length;
  const absentCount = records.filter((r) => r.status === "absent").length;
  const lateCount = records.filter((r) => r.status === "late").length;
  const halfDayCount = records.filter((r) => r.status === "halfDay").length;
  const leaveCount = records.filter((r) => r.status === "leave").length;
  const markedCount = presentCount + absentCount + lateCount + halfDayCount + leaveCount;
  const unmarkedCount = records.filter((r) => r.status === "unmarked").length;
  const totalCount = records.length;

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.rollNumber && s.rollNumber.toLowerCase().includes(q))
    );
  }, [students, search]);

  const selectedClass = classes.find((c) => c.id === activeClassId);
  
  const unsavedCount = records.filter(row => row.status !== "unmarked" && (row.studentId in localOverrides || row.studentId in studentNotes)).length;
  const hasExistingAttendance = existingAttendance.length > 0;
  const hasUnsavedChanges = unsavedCount > 0;
  const hasMarkedAny = records.some((r) => r.status !== "unmarked");
  const isAllUnmarked = unmarkedCount === totalCount && !hasExistingAttendance && !saved;

  // Has attendance already been recorded and nothing was modified?
  const isAlreadySaved = !attendanceError && !hasUnsavedChanges && (hasExistingAttendance || saved);

  // Allow saving whenever at least one student is marked and there are unsaved changes (matching School Admin)
  const canSubmit =
    !!attendanceSettings && !settingsError && (!isPeriodMode || (!!selectedSlot && !slotError)) && !studentsError && !attendanceError && !attendanceLoading && !studentsLoading &&
    isWorkingDay &&
    markedCount > 0 &&
    (hasUnsavedChanges || (!hasExistingAttendance && !saved)) &&
    isOnline &&
    !saveMutation.isPending &&
    totalCount > 0;

  const syncStatus = !isOnline
    ? "offline"
    : saveMutation.isPending
    ? "syncing"
    : isAllUnmarked
    ? "idle"
    : hasUnsavedChanges
    ? "dirty"
    : "synced";

  const statusTitle = !isOnline
    ? "You’re offline"
    : saveMutation.isPending
    ? "Saving…"
    : isAllUnmarked
    ? "Mark Attendance"
    : hasUnsavedChanges
    ? "Unsaved changes"
    : submitted
    ? "Attendance submitted"
    : "All changes saved";

  // ── Loading skeleton ───────────────────────────────────────

  // ── Picker screen ──────────────────────────────────────────

  const canLeave = () => {
    if (saveMutation.isPending) return false;
    if (hasUnsavedChanges) {
      setDiscardDialogOpen(true);
      return false;
    }
    return true;
  };
  function goBack() {
    if (!canLeave()) return;
    if (onBack) onBack();
    else setMode("pick");
  }
  if (settingsError && !attendanceSettings) {
    return (
      <ErrorState
        title="Couldn't load attendance settings"
        message={settingsError.message}
        onRetry={() => retrySettings()}
      />
    );
  }
  if (!attendanceSettings) return <Skeleton className="h-48 rounded-2xl" />;
  if (mode === "pick") {
    return (
      <AttendancePicker
        tenantId={currentTenantId}
        initialDate={date}
        periodMode={isPeriodMode}
        disableDates={disableFutureDates}
        onPick={(pickedClassId, pickedDate) => {
          setSelectedPeriod(1);
          setSelectedClassId(pickedClassId);
          setDate(pickedDate);
          setMode("mark");
        }}
      />
    );
  }

  if (classesError || (!classesLoading && !selectedClass)) {
    return (
      <ErrorState
        title="This class is unavailable"
        message="We couldn't load this class right now."
        onRetry={() => retryClasses()}
        onBack={goBack}
      />
    );
  }
  if (classesLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────

  const dateDisplay = new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const todayStr = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  })();
  const dayLabel =
    date === todayStr
      ? "Today"
      : new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { weekday: "short" });
  const classTitle = selectedClass
    ? `${/^class\b/i.test(selectedClass.name) ? selectedClass.name : `Class ${selectedClass.name}`}-${selectedClass.section}`
    : "Take Attendance";

  return (
    <div className="flex flex-col min-h-[calc(100vh-56px-32px)] lg:min-h-[calc(100vh-56px-48px)] space-y-2.5 sm:space-y-4">
      <div className="space-y-2.5 sm:space-y-4 flex-1">
        {/* 1. Header: Back + unsaved (left), Class badge on mobile / Class & Date pickers on desktop (right) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 -mt-1 sm:mt-0">
          <div className="flex flex-wrap items-center justify-start gap-2">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer group"
            >
              <ArrowLeft className="size-3.5 text-[#0d9488] transition-transform group-hover:-translate-x-0.5" />
              <span>Back</span>
            </button>
            {unsavedCount > 0 && (
              <span className="inline-flex h-9 items-center px-3 rounded-full text-[11.5px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50 tabular-nums">
                {unsavedCount} unsaved
              </span>
            )}
          </div>

          {/* Right: Class pill (with dropdown switcher when >1 class) + Desktop DatePicker */}
          <div className="flex items-center gap-2.5">
            {classes.length > 1 ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer shrink-0"
                  >
                    <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300">
                      <Users className="size-3.5" />
                    </span>
                    <span className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-100 whitespace-nowrap">
                      {classTitle}
                    </span>
                    <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="rounded-2xl min-w-[180px] p-1">
                  {classes.map((c) => {
                    const label = `${/^class\b/i.test(c.name) ? c.name : `Class ${c.name}`}-${c.section}`;
                    const isSelected = c.id === activeClassId;
                    return (
                      <DropdownMenuItem
                        key={c.id}
                        onClick={() => {
                          if (!canLeave()) return;
                          setSelectedPeriod(1);
                          setSelectedClassId(c.id);
                          setLocalOverrides({});
                          setStudentNotes({});
                          setSaved(false);
                        }}
                        className={cn(
                          "rounded-xl text-xs font-medium cursor-pointer flex items-center justify-between",
                          isSelected && "bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF] font-semibold"
                        )}
                      >
                        <span>{label}</span>
                        {isSelected && <Check className="size-3.5" />}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs shrink-0">
                <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300">
                  <Users className="size-3.5" />
                </span>
                <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-100 whitespace-nowrap">
                  {classTitle}
                </h1>
              </div>
            )}

            <div className="hidden sm:block w-44">
              <DatePicker
                date={date ? new Date(date) : undefined}
                disabled={disableFutureDates}
                onChange={(d) => {
                  if (d && canLeave()) {
                    const y = d.getFullYear();
                    const m = String(d.getMonth() + 1).padStart(2, '0');
                    const day = String(d.getDate()).padStart(2, '0');
                    setSelectedPeriod(1);
                    setDate(`${y}-${m}-${day}`);
                    setLocalOverrides({});
                    setStudentNotes({});
                    setSaved(false);
                  }
                }}
                className="w-full h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 shadow-2xs text-xs font-semibold text-foreground [&_svg]:text-[#0D9488] dark:[&_svg]:text-[#2DD4BF]"
              />
            </div>
          </div>
        </div>

        {attendanceError && (
          <ErrorState compact message="Could not load attendance records." onRetry={() => retryAttendance()} />
        )}

        {isPeriodMode && (
          <section aria-label="Class timetable" className="rounded-2xl border bg-card p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Class timetable</h2>
              <span className="text-xs text-muted-foreground">{dateDisplay}</span>
            </div>
            {slotError ? (
              <ErrorState compact className="mt-3" message="Could not load the timetable." onRetry={() => retrySlots()} />
            ) : !slotData ? (
              <Skeleton className="mt-3 h-20 w-full rounded-xl" />
            ) : !slotData.periods.length ? (
              <p role="status" className="mt-3 text-sm text-muted-foreground">No lessons scheduled for this class on this date. Choose another date or update the class timetable.</p>
            ) : (
              <div className="mt-2.5 flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {slotData.periods.map(slot => {
                  const isActive = slot.periodNumber === periodNumber;
                  return (
                    <button
                      key={slot.timetableId}
                      type="button"
                      aria-pressed={isActive}
                      disabled={saveMutation.isPending}
                      onClick={() => {
                        if (slot.periodNumber !== periodNumber && canLeave()) setSelectedPeriod(slot.periodNumber);
                      }}
                      className={cn(
                        "flex-1 min-w-[148px] rounded-xl border px-3 py-2.5 text-left text-xs transition-all cursor-pointer disabled:opacity-50",
                        isActive
                          ? "border-[#0D9488] bg-[#E6F4F1]/70 dark:bg-teal-950/50 dark:border-teal-600 shadow-2xs"
                          : "border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-[#0D9488]/50 hover:bg-slate-50/70 dark:hover:bg-zinc-800/60"
                      )}
                    >
                      <span className="flex items-center justify-between gap-1.5 text-[10.5px] font-medium text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          {isActive && <span className="size-1.5 rounded-full bg-[#0D9488]" />}
                          P{slot.periodNumber}
                        </span>
                        {slot.marked > 0 && (
                          <span className="rounded-full bg-[#E6F4F1] dark:bg-teal-950 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#0D9488] dark:text-teal-300 tabular-nums">
                            {slot.marked}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block font-semibold text-[13px] text-foreground truncate">
                        {slot.subjectName || "Lesson"}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-muted-foreground tabular-nums">
                        {slot.startTime} – {slot.endTime}
                      </span>
                      {slot.teacherName && (
                        <span className="mt-0.5 block truncate text-[10.5px] text-muted-foreground/80">
                          {slot.teacherName}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {showRoster && <>
        {!isWorkingDay && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-800 dark:border-amber-700/60 dark:bg-amber-900/30 dark:text-amber-200">
            {date} is not a working day for this school. Attendance can only be marked on the working days configured in School Settings.
          </div>
        )}

      {/* Controls Row: Mark all present, Mark all absent, Reset & Search (matching School Admin UI) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-3 pt-0.5">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => markAll("present")}
            disabled={!students.length || attendanceLoading || !!attendanceError || saveMutation.isPending}
            className="h-8 sm:h-8.5 px-2.5 sm:px-3.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[11px] sm:text-xs font-medium gap-1 sm:gap-1.5 shadow-2xs shrink-0 whitespace-nowrap cursor-pointer"
          >
            <span className="hidden sm:inline-block size-1.5 rounded-full bg-emerald-500" />
            <UserCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            Mark all present
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => markAll("absent")}
            disabled={!students.length || attendanceLoading || !!attendanceError || saveMutation.isPending}
            className="h-8 sm:h-8.5 px-2.5 sm:px-3.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[11px] sm:text-xs font-medium gap-1 sm:gap-1.5 shadow-2xs shrink-0 whitespace-nowrap cursor-pointer"
          >
            <span className="hidden sm:inline-block size-1.5 rounded-full bg-rose-500" />
            <UserX className="size-3.5 text-rose-600 dark:text-rose-400" />
            Mark all absent
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setLocalOverrides({});
              setStudentNotes({});
              setSaved(false);
              setSubmitted(false);
            }}
            disabled={!hasUnsavedChanges}
            className="h-8 sm:h-8.5 px-2.5 sm:px-3.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[11px] sm:text-xs font-medium gap-1 sm:gap-1.5 shadow-2xs shrink-0 whitespace-nowrap cursor-pointer"
          >
            <span className="hidden sm:inline-block size-1.5 rounded-full bg-slate-400" />
            <RotateCcw className="size-3 text-slate-500 dark:text-zinc-400" />
            Reset
          </Button>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80 lg:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 dark:text-zinc-500 pointer-events-none" />
          <Input
            type="text"
            placeholder="Search by name or roll no..."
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

      {/* Attendance List */}
      {attendanceLoading && !studentsError ? <Skeleton className="h-24 rounded-2xl" /> : studentsError ? <ErrorState compact message="Could not load students." onRetry={() => retryStudents()} /> : studentsLoading ? (
        <div className="space-y-2.5">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
        </div>
      ) : students.length === 0 ? (
        <div className="bg-white dark:bg-zinc-950 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 text-center py-16">
          <div className="size-11 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center mx-auto mb-3">
            <Users className="size-5" />
          </div>
          <p className="text-muted-foreground text-sm">
            {activeClassId ? "No students in this class" : "Select a class to begin"}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Attendance Cards (< md) */}
          <div className="md:hidden space-y-2.5">
            {filteredStudents.length === 0 ? (
              <div className="bg-white dark:bg-zinc-950 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 py-12 text-center text-xs text-muted-foreground">
                No students found matching &ldquo;{search}&rdquo;
              </div>
            ) : (
              filteredStudents.map((student) => {
                const record = records.find((r) => r.studentId === student.id);
                const currentStatus = record?.status ?? "unmarked";
                const isUnsaved = localOverrides[student.id] !== undefined;

                return (
                  <div
                    key={student.id}
                    className="bg-white dark:bg-zinc-950 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 p-3.5 shadow-2xs space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="size-9 rounded-full bg-[#E6F4F1] dark:bg-teal-950/50 border border-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] font-bold text-xs flex items-center justify-center shrink-0">
                          {getInitials(student.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold text-foreground truncate">
                              {student.name}
                            </span>
                            {isUnsaved && (
                              <span
                                className="size-2 rounded-full bg-amber-500 shrink-0 inline-block"
                                title="Unsaved change"
                              />
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground truncate">
                            Roll {student.rollNumber || "—"}
                          </p>
                        </div>
                      </div>

                      {!isPeriodMode && <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className={cn(
                              "size-8 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 shrink-0 cursor-pointer",
                              (studentNotes[student.id] ?? record?.note) && "text-[#0D9488] dark:text-[#2DD4BF]"
                            )}
                            title={(studentNotes[student.id] ?? record?.note) ? "View/edit note" : "Add note"}
                          >
                            <MessageSquare className="size-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-64 p-3 space-y-2 rounded-2xl">
                          <span className="text-xs font-semibold text-foreground">
                            Note for {student.name}
                          </span>
                          <textarea
                            rows={3}
                            value={studentNotes[student.id] ?? record?.note ?? ""}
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
                      </Popover>}
                    </div>

                    <div className={isPeriodMode ? "grid grid-cols-4 gap-1.5" : "grid grid-cols-5 gap-1.5"}>
                      {statusOptions.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => updateRecord(student.id, currentStatus === opt.key ? "unmarked" : opt.key)}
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

          {/* Desktop Attendance Table (>= md) */}
          <div className="hidden md:flex bg-white dark:bg-zinc-950 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 shadow-xs overflow-hidden flex-col">
            <div className="overflow-x-auto relative" style={{ scrollbarWidth: "thin" }}>
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr className="border-b border-slate-100 dark:border-zinc-800/80 bg-slate-50/95 dark:bg-zinc-900/95 backdrop-blur-xs">
                    <th className="pl-6 py-3.5 text-[11px] font-semibold tracking-wider text-slate-500 dark:text-zinc-400 uppercase w-14">
                      #
                    </th>
                    <th className="px-4 py-3.5 text-[11px] font-semibold tracking-wider text-slate-500 dark:text-zinc-400 uppercase">
                      Student
                    </th>
                    <th className="px-4 py-3.5 text-[11px] font-semibold tracking-wider text-slate-500 dark:text-zinc-400 uppercase w-32">
                      Roll
                    </th>
                    <th className={cn("py-3.5 text-[11px] font-semibold tracking-wider text-slate-500 dark:text-zinc-400 uppercase text-right", isPeriodMode ? "pr-6 w-52" : "px-4 w-56")}>
                      Status
                    </th>
                    {!isPeriodMode && <th className="pr-6 py-3.5 text-right text-[11px] font-semibold tracking-wider text-slate-500 dark:text-zinc-400 uppercase w-20">
                      Note
                    </th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-xs text-muted-foreground">
                        No students found matching &ldquo;{search}&rdquo;
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student, index) => {
                      const record = records.find((r) => r.studentId === student.id);
                      const currentStatus = record?.status ?? "unmarked";
                      const isUnsaved = localOverrides[student.id] !== undefined;

                      return (
                        <tr
                          key={student.id}
                          className="hover:bg-slate-50/60 dark:hover:bg-zinc-900/40 transition-colors"
                        >
                          <td className="pl-6 py-3 text-xs font-mono text-muted-foreground">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="size-9 rounded-full bg-[#E6F4F1] dark:bg-teal-950/50 border border-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] font-bold text-xs flex items-center justify-center shrink-0">
                                {getInitials(student.name)}
                              </div>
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
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-xs font-medium text-slate-500 dark:text-zinc-400 font-mono">
                            {student.rollNumber || "—"}
                          </td>
                          <td className={cn("py-3 whitespace-nowrap", isPeriodMode ? "pr-6" : "px-4")}>
                            <div className="flex items-center justify-end gap-1.5">
                              {statusOptions.map((opt) => (
                                <button
                                  key={opt.key}
                                  type="button"
                                  onClick={() => updateRecord(student.id, currentStatus === opt.key ? "unmarked" : opt.key)}
                                  title={opt.title}
                                  className={cn(
                                    opt.key === "leave" ? "h-8 px-2.5 text-[12px]" : "size-8 text-[13px]",
                                    "rounded-lg font-semibold transition-all cursor-pointer flex items-center justify-center select-none shadow-2xs",
                                    currentStatus === opt.key
                                      ? opt.activeClass
                                      : "bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/80 hover:border-slate-300"
                                  )}
                                >
                                  {opt.short}
                                </button>
                              ))}
                            </div>
                          </td>
                          {!isPeriodMode && <td className="pr-6 py-3 whitespace-nowrap text-right">
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className={cn(
                                    "size-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer",
                                    (studentNotes[student.id] ?? record?.note) && "text-[#0D9488] dark:text-[#2DD4BF]"
                                  )}
                                  title={(studentNotes[student.id] ?? record?.note) ? "View/edit note" : "Add note"}
                                >
                                  <MessageSquare className="size-4" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent align="end" className="w-64 p-3 space-y-2 rounded-2xl">
                                <span className="text-xs font-semibold text-foreground">
                                  Note for {student.name}
                                </span>
                                <textarea
                                  rows={3}
                                  value={studentNotes[student.id] ?? record?.note ?? ""}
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
                          </td>}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
      </>}
      </div>

      {/* Floating bottom capsule (matching School Admin UI) */}
      {showRoster && students.length > 0 && (
        <div className="sticky bottom-2 z-30 mx-auto w-full sm:w-fit max-w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-1.5 sm:gap-3 rounded-2xl sm:rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md p-2 sm:px-3 sm:py-2 shadow-lg">
          {/* Left Status counts */}
          <div className="flex items-center justify-center gap-2 sm:gap-2.5 min-w-0">
            {!isOnline ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-[11px] sm:text-xs font-medium text-red-600 dark:text-red-400">
                <WifiOff className="size-3.5 shrink-0" />
                <span>Offline · Changes pending</span>
              </div>
            ) : markedCount === 0 ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] sm:text-xs font-medium text-slate-500 dark:text-zinc-400 tabular-nums">
                <span className="size-1.5 rounded-full bg-slate-400 inline-block" />
                <span>— {unmarkedCount}</span>
              </div>
            ) : (
              <div className="inline-flex w-full sm:w-auto flex-wrap sm:flex-nowrap items-center justify-center gap-x-2 gap-y-0.5 sm:gap-2.5 px-2.5 sm:px-3 py-1 rounded-xl sm:rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] sm:text-xs font-medium text-slate-600 dark:text-zinc-300 tabular-nums">
                <div className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-500 inline-block" />
                  <span className="font-semibold text-slate-700 dark:text-zinc-200">Present {presentCount}</span>
                </div>

                {absentCount > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-rose-500 inline-block" />
                    <span>Absent {absentCount}</span>
                  </div>
                )}

                {lateCount > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-amber-500 inline-block" />
                    <span>Late {lateCount}</span>
                  </div>
                )}

                {halfDayCount > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-blue-500 inline-block" />
                    <span>Half Day {halfDayCount}</span>
                  </div>
                )}

                {leaveCount > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-purple-500 inline-block" />
                    <span>Leave {leaveCount}</span>
                  </div>
                )}

                {unmarkedCount > 0 && (
                  <div className="flex items-center gap-1.5 text-slate-400 dark:text-zinc-500">
                    <span className="size-1.5 rounded-full bg-slate-300 dark:bg-zinc-700 inline-block" />
                    <span>— {unmarkedCount}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Save / Saved button */}
          <div className="w-full sm:w-auto shrink-0">
            {isAlreadySaved ? (
              <div className="inline-flex w-full sm:w-auto h-8 sm:h-8.5 items-center justify-center gap-1.5 px-3.5 sm:px-4 rounded-full text-[11px] sm:text-xs font-semibold bg-[#4ca69a] text-white select-none cursor-default shadow-xs whitespace-nowrap">
                <Check className="size-3.5 shrink-0" />
                <span>All saved</span>
              </div>
            ) : (
              <Button
                type="button"
                size="sm"
                disabled={!canSubmit}
                onClick={() => {
                  if (canSubmit) {
                    saveMutation.mutate();
                  }
                }}
                className={cn(
                  "w-full sm:w-auto h-8 sm:h-8.5 px-3.5 sm:px-4 rounded-full text-[11px] sm:text-xs font-semibold gap-1.5 shadow-xs transition-all whitespace-nowrap",
                  canSubmit
                    ? "bg-brand hover:bg-brand/90 text-brand-foreground cursor-pointer"
                    : "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                )}
              >
                {saveMutation.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Check className="size-3.5" />
                )}
                <span>
                  {saveMutation.isPending
                    ? "Saving..."
                    : unsavedCount > 0
                    ? `Save ${unsavedCount} ${unsavedCount === 1 ? "change" : "changes"}`
                    : "Save Attendance"}
                </span>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Custom In-App Discard Unsaved Changes Alert Dialog */}
      <AlertDialog open={discardDialogOpen} onOpenChange={setDiscardDialogOpen}>
        <AlertDialogContent className="sm:max-w-[360px] rounded-2xl border border-black/[0.08] dark:border-zinc-800 px-5 py-4 gap-0 shadow-xl">
          <div className="flex items-center gap-3 text-left w-full">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/60 text-amber-600 dark:text-amber-400">
              <AlertCircle className="size-4.5" />
            </span>
            <div className="min-w-0 flex-1 text-left">
              <AlertDialogTitle className="text-[14.5px] font-semibold tracking-tight text-foreground leading-tight text-left">
                Discard unsaved changes?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-[12.5px] text-muted-foreground mt-0.5 leading-snug text-left">
                {unsavedCount > 0
                  ? `${unsavedCount} unsaved ${unsavedCount === 1 ? "change" : "changes"} will be lost.`
                  : "Your unsaved changes will be lost."}
              </AlertDialogDescription>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-end gap-2 w-full">
            <AlertDialogCancel className="mt-0 h-9 rounded-full px-4 text-xs font-medium cursor-pointer">
              Keep editing
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setDiscardDialogOpen(false);
                setLocalOverrides({});
                setStudentNotes({});
                if (onBack) onBack();
                else setMode("pick");
              }}
              className="h-9 rounded-full bg-rose-600 hover:bg-rose-700 text-white px-5 text-xs font-semibold cursor-pointer"
            >
              Discard
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
