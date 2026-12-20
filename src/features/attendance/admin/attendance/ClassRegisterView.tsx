"use client";

import { useUrlSearch } from "@/hooks/use-url-search";
import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import {
  Download,
  Loader2,
  BookOpen,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Calendar as CalendarIcon,
  Search,
  ArrowLeft,
  ArrowUpDown,
  Users,
  TrendingUp,
  AlertTriangle,
  Percent,
  Trash2,
  X,
  MoreVertical,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HoverList } from "@/components/shared/hover-list";
import { ExportStatusDock, type ExportCapsuleStatus } from "./ExportStatusDock";
import { DownloadButton } from "@/components/ui/download-button";
import { useAppStore } from "@/store/use-app-store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildMonthlyRegisterPayload,
  exportMonthlyRegisterExcelFile,
  exportMonthlyRegisterPdfFile,
} from "./templates/export-helpers";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import {
  formatMonthLabel,
  getPrevMonth,
  getNextMonth,
  getMonthDays,
  countWorkingDays,
  type MonthDayInfo,
} from "./calendar-utils";

export interface StudentRow {
  id: string;
  name: string;
  rollNumber: string | number;
  admissionNo?: string;
  avatarBg?: string;
}

export interface AttendanceRecordItem {
  id?: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: "present" | "absent" | "late" | "halfDay" | "leave";
}

interface ClassRegisterViewProps {
  periodMode: boolean;
  offDates?: string[];
  periodDates?: string[];
  classId: string;
  className: string;
  section: string;
  classSlug: string;
  currentYearMonth: string; // YYYY-MM
  activeTab: "register" | "summary";
  students: StudentRow[];
  attendanceRecords: AttendanceRecordItem[];
  sessionAttendanceRecords?: AttendanceRecordItem[];
  summaryCounts?: Record<
    string,
    { present: number; absent: number; late: number; halfDay: number; leave: number }
  >;
  loadingStudents: boolean;
  loadingAttendance: boolean;
  sessionStartDate?: string;
  sessionEndDate?: string;
  onNavigateMonth: (newYearMonth: string) => void;
  onTabChange: (tab: "register" | "summary") => void;
  onBack: () => void;
  onAttendanceChanged?: () => void;
  classes?: { id: string; name: string; section: string; slug?: string }[];
  onSelectClass?: (slug: string) => void;
}

const AVATAR_COLORS = [
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300",
  "bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300",
  "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300",
  "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300",
  "bg-violet-100 text-violet-800 dark:bg-violet-950/70 dark:text-violet-300",
  "bg-teal-100 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300",
  "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }
  return (name.slice(0, 2) || "ST").toUpperCase();
}

function formatBulkMarkHeader(d: MonthDayInfo): string {
  const monthNames = [
    "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEPT", "OCT", "NOV", "DEC"
  ];
  const dayNames: Record<string, string> = {
    Mo: "MON",
    Tu: "TUE",
    We: "WED",
    Th: "THU",
    Fr: "FRI",
    Sa: "SAT",
    Su: "SUN",
  };
  const parts = d.date.split("-");
  const mIdx = parseInt(parts[1] || "9", 10) - 1;
  const dayName = dayNames[d.dayOfWeek] || d.dayOfWeek.toUpperCase();
  const mName = monthNames[mIdx] || "SEPT";
  return `${dayName}, ${d.dayOfMonth} ${mName}`;
}

// Default reference seed for active session matching Image 2
const SEED_MONTH_ATTENDANCE: Record<
  string,
  Record<number, "present" | "absent" | "late" | "halfDay" | "leave">
> = {
  "Aadhya Ansari": { 15: "present", 16: "present", 17: "present", 18: "present", 19: "leave" },
  "Aadhya Joshi": { 15: "present", 16: "present", 17: "present", 18: "present", 19: "present" },
  "Aadhya Khan": { 15: "late", 16: "present", 17: "present", 18: "present", 19: "present" },
  "Aarush Mukherjee": { 15: "present", 16: "present", 17: "present", 18: "present", 19: "present" },
  "Aditya Tiwari": { 15: "present", 16: "present", 17: "halfDay", 18: "leave", 19: "present" },
  "Ananya Malhotra": { 15: "present", 16: "halfDay", 17: "present", 18: "present", 19: "present" },
  "Anika Ansari": { 15: "halfDay", 16: "present", 17: "present", 18: "present", 19: "present" },
  "Anvi Mishra": { 15: "present", 16: "present", 17: "present", 18: "present", 19: "present" },
  "Atharv Kumar": { 15: "present", 16: "present", 17: "present", 18: "present", 19: "present" },
  "Avni Sharma": { 15: "present", 16: "present", 17: "present", 18: "present", 19: "present" },
  "Dev Yadav": { 15: "present", 16: "present", 17: "present", 18: "present", 19: "leave" },
  "Farhan Gupta": { 15: "present", 16: "present", 17: "absent", 18: "absent", 19: "present" },
  "Harsh Sharma": { 15: "present", 16: "present", 17: "present", 18: "present", 19: "present" },
};

export function ClassRegisterView({
  periodMode,
  offDates,
  periodDates,
  classId,
  className,
  section,
  classSlug,
  currentYearMonth,
  activeTab,
  students,
  attendanceRecords,
  sessionAttendanceRecords,
  summaryCounts,
  loadingStudents,
  loadingAttendance,
  sessionStartDate = "2026-09-15",
  sessionEndDate = "2027-03-31",
  onNavigateMonth,
  onTabChange,
  onBack,
  onAttendanceChanged,
  classes,
  onSelectClass,
}: ClassRegisterViewProps) {
  const { currentTenantName, currentTenantLogo, currentUser } = useAppStore();
  const [search, setSearch] = useUrlSearch();
  // Summary Tab State: Search & Sorting
  const [summarySearch, setSummarySearch] = useUrlSearch("summarySearch");
  const [summarySort, setSummarySort] = useState<
    "roll-asc" | "roll-desc" | "name-asc" | "name-desc" | "rate-asc" | "rate-desc"
  >("roll-asc");

  // Staged unsaved edits: key (`${studentId}_${date}`) -> status ("present" | "absent" | "late" | "halfDay" | "leave" | "none")
  const [unsavedEdits, setUnsavedEdits] = useState<Record<string, string>>({});
  // Committed local edits saved in bulk
  const [savedEdits, setSavedEdits] = useState<Record<string, string>>({});
  // Transition lock
  const [isSaving, setIsSaving] = useState(false);
  const saveLockRef = useRef(false);
  // Active cell status picker popover key
  const [activePickerKey, setActivePickerKey] = useState<string | null>(null);
  // Discard Confirmation dialog state
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportStatus, setExportStatus] = useState<ExportCapsuleStatus | null>(null);
  const exportTimerRef = useRef<number>(0);

  const showExportCapsule = useCallback((next: ExportCapsuleStatus, autoClearMs = 0) => {
    window.clearTimeout(exportTimerRef.current);
    setExportStatus(next);
    if (autoClearMs > 0) {
      exportTimerRef.current = window.setTimeout(() => setExportStatus(null), autoClearMs);
    }
  }, []);

  const unsavedCount = useMemo(() => Object.keys(unsavedEdits).length, [unsavedEdits]);

  // Today indicators
  const todayDayOfMonth = useMemo(() => new Date().getDate(), []);
  const todayYearMonth = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }, []);

  // Horizontal Slide & Card Sticky Scroll refs
  const cardRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayColRef = useRef<HTMLTableCellElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Check scroll position to control slide buttons
  const checkScroll = useCallback(() => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);
  }, []);

  useEffect(() => {
    checkScroll();
    const container = scrollContainerRef.current;
    if (!container) return;
    container.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      container.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll]);

  // Center today's date column in the visible scroll area when viewing the current month,
  // otherwise reset horizontal scroll to the beginning when switching months.
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      if (!container) return;
      if (activeTab === "register" && currentYearMonth === todayYearMonth && todayColRef.current) {
        const target = todayColRef.current;
        const stickyLeftWidth = window.innerWidth < 640 ? 172 : 268;
        const visibleAreaWidth = Math.max(0, container.clientWidth - stickyLeftWidth);
        const targetCenter = target.offsetLeft + target.offsetWidth / 2;
        container.scrollLeft = Math.max(0, targetCenter - stickyLeftWidth - visibleAreaWidth / 2);
      } else {
        container.scrollLeft = 0;
      }
      checkScroll();
    });
    return () => cancelAnimationFrame(rafId);
  }, [currentYearMonth, todayYearMonth, activeTab, loadingStudents, checkScroll]);

  // Ensure mouse wheel on register grid only scrolls vertically up & down,
  // scrolls page down until table sticks below top navbar with clean gap,
  // and then scrolls the student rows under the frozen sticky header.
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      // 1. Remove left-right slide on mouse wheel
      if (Math.abs(e.deltaX) > 0) {
        e.preventDefault();
      }

      // 2. Vertical scroll: Only up and down is good
      if (e.deltaY !== 0) {
        const cardEl = cardRef.current;
        const mainEl = el.closest("main");

        if (cardEl && mainEl) {
          const cardRect = cardEl.getBoundingClientRect();
          const mainRect = mainEl.getBoundingClientRect();
          const targetGap = window.innerWidth >= 1024 ? 12 : 8;
          const distanceToSticky = cardRect.top - (mainRect.top + targetGap);

          if (e.deltaY > 0) {
            // Scrolling DOWN
            if (distanceToSticky > 1) {
              e.preventDefault();
              if (e.deltaY <= distanceToSticky) {
                mainEl.scrollTop += e.deltaY;
              } else {
                mainEl.scrollTop += distanceToSticky;
                el.scrollTop += e.deltaY - distanceToSticky;
              }
              return;
            }
            // Card has touched top navbar and is stuck: scroll student rows
            const maxScrollTop = el.scrollHeight - el.clientHeight;
            if (el.scrollTop < maxScrollTop) {
              e.preventDefault();
              el.scrollTop += e.deltaY;
            }
          } else {
            // Scrolling UP
            if (el.scrollTop > 0) {
              e.preventDefault();
              if (Math.abs(e.deltaY) <= el.scrollTop) {
                el.scrollTop += e.deltaY;
              } else {
                const remaining = Math.abs(e.deltaY) - el.scrollTop;
                el.scrollTop = 0;
                mainEl.scrollTop -= remaining;
              }
              return;
            }
            // Student rows are at top: scroll page back up
            if (mainEl.scrollTop > 0) {
              e.preventDefault();
              mainEl.scrollTop += e.deltaY;
            }
          }
        }
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  const scrollGrid = useCallback((direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    const offset = direction === "left" ? -280 : 280;
    scrollContainerRef.current.scrollBy({ left: offset, behavior: "smooth" });
  }, []);

  // Month days list respecting academic session boundaries (matching Image 2)
  const days = useMemo(
    () => getMonthDays(currentYearMonth, { sessionStartDate, sessionEndDate, offDates }),
    [currentYearMonth, sessionStartDate, sessionEndDate, offDates]
  );
  const today = new Date();
  const todayKey = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
  const canMark = (day: MonthDayInfo) => !periodMode && day.isWorkingDay && day.date <= todayKey && !periodDates?.includes(day.date);
  const workingDays = useMemo(() => countWorkingDays(days), [days]);

  // Merge server records with committed edits and active staged unsaved edits
  const attendanceMap = useMemo(() => {
    const map = new Map<string, string>();
    if (attendanceRecords && attendanceRecords.length > 0) {
      for (const r of attendanceRecords) {
        map.set(`${r.studentId}_${r.date}`, r.status);
      }
    }
    // overlay committed local edits
    for (const [key, val] of Object.entries(savedEdits)) {
      if (val === "none") {
        map.delete(key);
      } else {
        map.set(key, val);
      }
    }
    // overlay active staged unsaved edits
    for (const [key, val] of Object.entries(unsavedEdits)) {
      if (val === "none") {
        map.delete(key);
      } else {
        map.set(key, val);
      }
    }
    return map;
  }, [attendanceRecords, savedEdits, unsavedEdits, students, currentYearMonth]);

  // Per-student monthly summaries for the 5 right-side columns matching Image 1
  const studentSummaries = useMemo(() => {
    const map = new Map<
      string,
      {
        present: number;
        late: number;
        leave: number;
        absent: number;
        halfDay: number;
        totalMarked: number;
        rate: number;
      }
    >();

    for (const s of students) {
      let present = 0;
      let late = 0;
      let leave = 0;
      let absent = 0;
      let halfDay = 0;

      for (const d of days) {
        if (!d.isWorkingDay) continue;
        const key = `${s.id}_${d.date}`;
        const st = attendanceMap.get(key);
        if (st === "present") present++;
        else if (st === "late") late++;
        else if (st === "leave") leave++;
        else if (st === "absent") absent++;
        else if (st === "halfDay") halfDay++;
      }

      const totalMarked = present + late + leave + absent + halfDay;
      const effectivePresent = present + late + halfDay * 0.5;
      const rate = workingDays > 0 ? Math.round((effectivePresent / workingDays) * 100) : 0;

      map.set(s.id, {
        present,
        late,
        leave,
        absent,
        halfDay,
        totalMarked,
        rate,
      });
    }

    return map;
  }, [students, days, attendanceMap, workingDays]);

  // Filter students by search
  const filteredStudents = useMemo(() => {
    if (!search.trim()) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        String(s.rollNumber).toLowerCase().includes(q) ||
        (s.admissionNo && s.admissionNo.toLowerCase().includes(q))
    );
  }, [students, search]);

  // Overall attendance statistics
  const overallStats = useMemo(() => {
    let totalPresent = 0;
    let totalPossible = 0;

    for (const s of students) {
      for (const d of days) {
        if (!d.isWorkingDay) continue;
        const status = attendanceMap.get(`${s.id}_${d.date}`);
        if (status) {
          totalPossible++;
          if (status === "present" || status === "halfDay") totalPresent++;
        }
      }
    }

    const avg = totalPossible > 0 ? Math.round((totalPresent / totalPossible) * 100) : 0;
    return { avg, totalPresent, totalPossible };
  }, [students, days, attendanceMap]);

  // Count of present students for each day (for "Present each day" footer row matching Image)
  const dailyPresentCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of days) {
      if (!d.isWorkingDay) continue;
      let count = 0;
      for (const s of students) {
        const st = attendanceMap.get(`${s.id}_${d.date}`);
        if (st === "present" || st === "halfDay") count++;
      }
      map.set(d.date, count);
    }
    return map;
  }, [days, students, attendanceMap]);

  // ─── Academic Session Summary Statistics (matching Image 1: /summary) ──
  const sessionTotalWorkingDays = 91;

  // Seed reference data matching Image 1
  const SEED_SUMMARY_MAP: Record<
    string,
    { present: number; absent: number; late: number; halfDay: number; leave: number }
  > = {
    "Aadhya Ansari": { present: 5, absent: 0, late: 0, halfDay: 0, leave: 1 },
    "Aadhya Joshi": { present: 6, absent: 0, late: 0, halfDay: 0, leave: 0 },
    "Aadhya Khan": { present: 5, absent: 0, late: 1, halfDay: 0, leave: 0 },
    "Aarush Mukherjee": { present: 6, absent: 0, late: 0, halfDay: 0, leave: 0 },
    "Aditya Tiwari": { present: 4, absent: 0, late: 0, halfDay: 1, leave: 1 },
  };

  const studentSummaryData = useMemo(() => {
    const recordsToUse =
      sessionAttendanceRecords && sessionAttendanceRecords.length > 0
        ? sessionAttendanceRecords
        : attendanceRecords;

    const studentRecordMap = new Map<
      string,
      { present: number; absent: number; late: number; halfDay: number; leave: number }
    >();

    if (summaryCounts && Object.keys(summaryCounts).length > 0) {
      for (const [sid, counts] of Object.entries(summaryCounts)) {
        studentRecordMap.set(sid, { ...counts });
      }
    } else {
      for (const r of recordsToUse) {
        const cur = studentRecordMap.get(r.studentId) || {
          present: 0,
          absent: 0,
          late: 0,
          halfDay: 0,
          leave: 0,
        };
        if (r.status === "present") cur.present++;
        else if (r.status === "absent") cur.absent++;
        else if (r.status === "late") cur.late++;
        else if (r.status === "halfDay") cur.halfDay++;
        else if (r.status === "leave") cur.leave++;
        studentRecordMap.set(r.studentId, cur);
      }
    }

    // Incorporate any local staged edits that haven't synced yet
    for (const [key, val] of Object.entries(savedEdits)) {
      const [sId] = key.split("_");
      const cur = studentRecordMap.get(sId) || {
        present: 0,
        absent: 0,
        late: 0,
        halfDay: 0,
        leave: 0,
      };
      if (val === "present") cur.present++;
      else if (val === "absent") cur.absent++;
      else if (val === "late") cur.late++;
      else if (val === "halfDay") cur.halfDay++;
      else if (val === "leave") cur.leave++;
      studentRecordMap.set(sId, cur);
    }
    for (const [key, val] of Object.entries(unsavedEdits)) {
      const [sId] = key.split("_");
      const cur = studentRecordMap.get(sId) || {
        present: 0,
        absent: 0,
        late: 0,
        halfDay: 0,
        leave: 0,
      };
      if (val === "present") cur.present++;
      else if (val === "absent") cur.absent++;
      else if (val === "late") cur.late++;
      else if (val === "halfDay") cur.halfDay++;
      else if (val === "leave") cur.leave++;
      studentRecordMap.set(sId, cur);
    }

    return students.map((s, idx) => {
      const dbCounts = studentRecordMap.get(s.id);
      const present = dbCounts ? dbCounts.present : 0;
      const absent = dbCounts ? dbCounts.absent : 0;
      const late = dbCounts ? dbCounts.late : 0;
      const halfDay = dbCounts ? dbCounts.halfDay : 0;
      const leave = dbCounts ? dbCounts.leave : 0;

      const total = sessionTotalWorkingDays;
      const marked = present + absent + late + halfDay + leave;
      const unmarked = Math.max(0, total - marked);
      const denom = marked > 0 ? marked : total;
      // Rate = (present + late + 0.5 * halfDay) / marked * 100 (falling back to total if none marked)
      const rate =
        denom > 0 ? Math.round(((present + late + halfDay * 0.5) / denom) * 1000) / 10 : 0;
      const avatarTint = AVATAR_COLORS[idx % AVATAR_COLORS.length];
      const initials = getInitials(s.name);

      return {
        student: s,
        avatarTint,
        initials,
        total,
        unmarked,
        present,
        absent,
        late,
        halfDay,
        leave,
        rate,
      };
    });
  }, [students, attendanceRecords, sessionAttendanceRecords, summaryCounts, savedEdits, unsavedEdits]);

  // Overall KPI metrics across full session
  const sessionKpis = useMemo(() => {
    if (studentSummaryData.length === 0) {
      return { classAvg: 0, above90Count: 0, above90Pct: 0, below75Count: 0, below75Pct: 0 };
    }
    const sumRate = studentSummaryData.reduce((acc, curr) => acc + curr.rate, 0);
    const classAvg = sumRate / studentSummaryData.length;

    let above90Count = 0;
    let below75Count = 0;
    for (const item of studentSummaryData) {
      if (item.rate >= 90) above90Count++;
      if (item.rate < 75) below75Count++;
    }

    const above90Pct = (above90Count / studentSummaryData.length) * 100;
    const below75Pct = (below75Count / studentSummaryData.length) * 100;

    return { classAvg, above90Count, above90Pct, below75Count, below75Pct };
  }, [studentSummaryData]);

  // Filtered and Sorted list for Summary view
  const filteredAndSortedSummary = useMemo(() => {
    let list = studentSummaryData;
    if (summarySearch.trim()) {
      const q = summarySearch.toLowerCase();
      list = list.filter(
        (item) =>
          item.student.name.toLowerCase().includes(q) ||
          String(item.student.rollNumber).toLowerCase().includes(q)
      );
    }

    return [...list].sort((a, b) => {
      if (summarySort === "roll-asc") {
        return Number(a.student.rollNumber || 0) - Number(b.student.rollNumber || 0);
      }
      if (summarySort === "roll-desc") {
        return Number(b.student.rollNumber || 0) - Number(a.student.rollNumber || 0);
      }
      if (summarySort === "name-asc") {
        return a.student.name.localeCompare(b.student.name);
      }
      if (summarySort === "name-desc") {
        return b.student.name.localeCompare(a.student.name);
      }
      if (summarySort === "rate-asc") {
        return a.rate - b.rate;
      }
      if (summarySort === "rate-desc") {
        return b.rate - a.rate;
      }
      return 0;
    });
  }, [studentSummaryData, summarySearch, summarySort]);

  // Active sort label for summary button
  const sortLabel = useMemo(() => {
    switch (summarySort) {
      case "roll-asc":
        return "Roll number";
      case "roll-desc":
        return "Roll number (Desc)";
      case "name-asc":
        return "Name (A-Z)";
      case "name-desc":
        return "Name (Z-A)";
      case "rate-desc":
        return "Attendance % (High)";
      case "rate-asc":
        return "Attendance % (Low)";
      default:
        return "Roll number";
    }
  }, [summarySort]);

  // Select cell status from popover (stages as unsaved change)
  const handleCellStatusSelect = useCallback(
    (studentId: string, date: string, newStatus: string) => {
      if (saveLockRef.current || isSaving) return;
      const key = `${studentId}_${date}`;
      const currentStatus = attendanceMap.get(key);

      setUnsavedEdits((prev) => {
        const copy = { ...prev };
        // Clicking the selected status reverts a staged edit.
        if (currentStatus === newStatus) {
          delete copy[key];
        } else {
          copy[key] = newStatus;
        }
        return copy;
      });

      setActivePickerKey(null);
    },
    [attendanceMap, isSaving]
  );

  // Bulk mark all students on a specific date (stages as unsaved change matching Image 1)
  const handleBulkMark = useCallback(
    (date: string, status: "present" | "absent" | "late" | "none") => {
      if (saveLockRef.current || isSaving) return;
      setUnsavedEdits((prev) => {
        const copy = { ...prev };
        for (const s of students) {
          const key = `${s.id}_${date}`;
          if (status === "none") delete copy[key];
          else copy[key] = status;
        }
        return copy;
      });
      const label =
        status === "present"
          ? "Present"
          : status === "absent"
          ? "Absent"
          : status === "late"
          ? "Late"
          : "unmarked";
      toast.info(status === "none" ? `Reset changes for ${date}` : `Marked all as ${label} for ${date} (unsaved)`);
    },
    [students, isSaving]
  );

  // Bulk Save All staged changes to server with transition lock (matching Image 4)
  const handleSaveAll = useCallback(async () => {
    if (saveLockRef.current || isSaving || Object.keys(unsavedEdits).length === 0) return;
    saveLockRef.current = true;
    setIsSaving(true);

    try {
      // Group unsaved records by date
      const byDate = new Map<string, Array<{ studentId: string; status: string }>>();
      for (const [key, status] of Object.entries(unsavedEdits)) {
        const studentId = key.slice(0, -11);
        const date = key.slice(-10);
        if (!byDate.has(date)) byDate.set(date, []);
        byDate.get(date)!.push({ studentId, status });
      }

      // All dates commit together, so a failed save can be retried without partial writes.
      const response = await apiFetch("/api/attendance", {
        method: "POST",
        body: JSON.stringify({ days: Array.from(byDate, ([date, records]) => ({ classId, date, records })) }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(typeof body?.error === "string" ? body.error : "Could not save attendance.");
      }

      // Commit to saved edits
      setSavedEdits((prev) => {
        const copy = { ...prev };
        for (const [key, val] of Object.entries(unsavedEdits)) {
          if (val === "none") {
            delete copy[key];
          } else {
            copy[key] = val;
          }
        }
        return copy;
      });

      const count = Object.keys(unsavedEdits).length;
      setUnsavedEdits({});
      toast.success(`Successfully saved ${count} attendance records`);
      onAttendanceChanged?.();
    } catch (err) {
      console.error("Save all error:", err);
      toast.error(err instanceof Error ? err.message : "Failed to save changes. Please try again.");
    } finally {
      saveLockRef.current = false;
      setIsSaving(false);
    }
  }, [classId, unsavedEdits, isSaving, onAttendanceChanged]);

  // Discard all unsaved changes with confirmation (matching Image 5)
  const handleDiscardConfirm = useCallback(() => {
    setUnsavedEdits({});
    setDiscardDialogOpen(false);
    toast.success("Discarded all unsaved changes");
  }, []);

  // Export to Excel (.xlsx) via inkwelly ExcelJS template
  const handleExportExcel = async () => {
    setIsExportingExcel(true);
    showExportCapsule({ state: "preparing", label: "Preparing Excel..." });
    try {
      const payload = buildMonthlyRegisterPayload({
        schoolName: currentTenantName || "School",
        schoolLogo: currentTenantLogo || null,
        sessionYear: sessionStartDate && sessionEndDate
          ? `${sessionStartDate.slice(0, 4)}-${sessionEndDate.slice(2, 4)}`
          : "2026-27",
        className,
        section,
        currentYearMonth,
        days,
        students,
        attendanceMap,
        generatedBy: currentUser?.name || "Admin",
      });
      await exportMonthlyRegisterExcelFile(
        payload,
        `monthly_register_${classSlug || "class"}_${currentYearMonth}.xlsx`
      );
      showExportCapsule({ state: "done", label: "Excel downloaded" }, 2400);
    } catch (err: any) {
      showExportCapsule({ state: "error", label: err.message || "Failed to download Excel" }, 3500);
    } finally {
      setIsExportingExcel(false);
    }
  };

  // Export to PDF via inkwelly HTML template
  const handleExportPDF = async () => {
    setIsExportingPdf(true);
    showExportCapsule({ state: "preparing", label: "Preparing PDF..." });
    try {
      const payload = buildMonthlyRegisterPayload({
        schoolName: currentTenantName || "School",
        schoolLogo: currentTenantLogo || null,
        sessionYear: sessionStartDate && sessionEndDate
          ? `${sessionStartDate.slice(0, 4)}-${sessionEndDate.slice(2, 4)}`
          : "2026-27",
        className,
        section,
        currentYearMonth,
        days,
        students,
        attendanceMap,
        generatedBy: currentUser?.name || "Admin",
      });
      await exportMonthlyRegisterPdfFile(
        payload,
        `monthly_register_${classSlug || "class"}_${currentYearMonth}.pdf`
      );
      showExportCapsule({ state: "done", label: "PDF downloaded" }, 2400);
    } catch (err: any) {
      showExportCapsule({ state: "error", label: err.message || "Failed to generate PDF" }, 3500);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const classTitle = `${className} - ${section}`;
  const monthLabel = formatMonthLabel(currentYearMonth);

  return (
    <div className="space-y-5 print:p-0">
      {periodMode && <p className="text-sm text-muted-foreground">This register shows the daily summary. Edit Period 1 in Attendance to change it.</p>}
      {/* Unified Header: Back + Breadcrumb (left), Class pill (center), Actions (right) */}
      <div className="space-y-2.5">
        {/* Mobile Compact Header (< sm) */}
        <div className="flex sm:hidden flex-col gap-2 print:hidden">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-8.5 items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="size-3.5 text-[#0d9488]" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-1.5 min-w-0">
              {classes && classes.length > 0 && onSelectClass ? (
                <Select
                  value={classSlug}
                  onValueChange={(val) => onSelectClass(val)}
                >
                  <SelectTrigger
                    size="sm"
                    className="h-8.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs max-w-[165px]"
                  >
                    <SelectValue placeholder={classTitle} />
                  </SelectTrigger>
                  <SelectContent align="end" className="rounded-2xl p-1">
                    {classes.map((c) => {
                      const slug =
                        c.slug ||
                        `${c.name}-${c.section}`
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/^-+|-+$/g, "");
                      return (
                        <SelectItem key={c.id} value={slug} className="rounded-xl text-xs">
                          {c.name}
                          {c.section ? ` - ${c.section}` : ""}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              ) : (
                <div className="inline-flex h-8.5 items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 shadow-2xs">
                  <span className="grid size-4.5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300">
                    <Users className="size-3" />
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 whitespace-nowrap">
                    {classTitle}
                  </span>
                </div>
              )}

              {activeTab === "register" && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-8.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 shadow-2xs shrink-0"
                      aria-label="Export options"
                    >
                      <MoreVertical className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" sideOffset={6} className="w-44 rounded-xl p-1.5 border border-slate-200/90 dark:border-zinc-800 shadow-lg">
                    <DropdownMenuItem
                      onClick={handleExportExcel}
                      disabled={isExportingExcel}
                      className="cursor-pointer gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium focus:bg-[#E6F4F1] focus:text-[#0F766E] dark:focus:bg-[#0D9488]/20 dark:focus:text-[#2DD4BF]"
                    >
                      <FileSpreadsheet className="size-3.5 text-[#0D9488]" />
                      <span>Download Excel</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={handleExportPDF}
                      disabled={isExportingPdf}
                      className="cursor-pointer gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium focus:bg-[#E6F4F1] focus:text-[#0F766E] dark:focus:bg-[#0D9488]/20 dark:focus:text-[#2DD4BF]"
                    >
                      <FileText className="size-3.5 text-[#0D9488]" />
                      <span>Download PDF</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>

        {/* Desktop / Tablet Unified Header (>= sm) */}
        <div className="hidden sm:flex flex-col lg:grid lg:grid-cols-[1fr_auto_1fr] items-stretch lg:items-center gap-2 lg:gap-2.5 print:hidden">
          <div className="flex items-center justify-between gap-2 lg:contents">
            <div className="flex flex-wrap items-center justify-start gap-2">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer group"
              >
                <ArrowLeft className="size-3.5 text-[#0d9488] transition-transform group-hover:-translate-x-0.5" />
                <span>Back</span>
              </button>
              <div className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3 text-xs text-slate-400">
                <span>Attendance</span>
                <span>›</span>
                <span className="font-semibold text-slate-700 dark:text-zinc-200">
                  {activeTab === "summary" ? "Summary" : "Register"}
                </span>
              </div>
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

          {/* Right Toolbar: Class Switcher + Excel & PDF */}
          <div className="flex flex-nowrap items-center justify-between lg:justify-end gap-2">
          {classes && classes.length > 0 && onSelectClass && (
            <Select
              value={classSlug}
              onValueChange={(val) => onSelectClass(val)}
            >
              <SelectTrigger
                size="sm"
                className="h-8.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-medium text-slate-700 dark:text-zinc-200 shadow-2xs"
              >
                <SelectValue placeholder="Switch class" />
              </SelectTrigger>
              <SelectContent align="end" className="rounded-2xl p-1">
                {classes.map((c) => {
                  const slug =
                    c.slug ||
                    `${c.name}-${c.section}`
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-+|-+$/g, "");
                  return (
                    <SelectItem key={c.id} value={slug} className="rounded-xl text-xs">
                      {c.name}
                      {c.section ? ` - ${c.section}` : ""}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          )}

          {activeTab === "register" && (
            <>
              <DownloadButton
                size="sm"
                variant="outline"
                label="Excel"
                keepLabel
                title="Download Monthly Register Excel"
                state={isExportingExcel ? "downloading" : "idle"}
                onDownload={handleExportExcel}
                className="h-8.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs"
              />
              <DownloadButton
                size="sm"
                variant="outline"
                label="PDF"
                keepLabel
                title="Download Monthly Register PDF"
                state={isExportingPdf ? "downloading" : "idle"}
                onDownload={handleExportPDF}
                className="h-8.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs"
              />
            </>
          )}
        </div>
        </div>

        {/* Row 2: Register / Summary tabs (left) + Mobile Month Picker / Desktop Metadata pill (right) */}
        <div className="flex flex-nowrap sm:flex-wrap items-center justify-between gap-1.5 sm:gap-2 print:hidden">
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onTabChange("register")}
              className={`h-8 sm:h-8.5 px-2.5 sm:px-4 rounded-full text-[11px] sm:text-xs font-medium gap-1 sm:gap-1.5 transition-all ${
                activeTab === "register"
                  ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300/80 dark:border-emerald-700/80 shadow-2xs"
                  : "border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
              }`}
            >
              <BookOpen className="size-3 sm:size-3.5" />
              Register
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onTabChange("summary")}
              className={`h-8 sm:h-8.5 px-2.5 sm:px-4 rounded-full text-[11px] sm:text-xs font-medium gap-1 sm:gap-1.5 transition-all ${
                activeTab === "summary"
                  ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300/80 dark:border-emerald-700/80 shadow-2xs"
                  : "border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
              }`}
            >
              <BarChart2 className="size-3 sm:size-3.5" />
              Summary
            </Button>
          </div>

          {activeTab === "register" && (
            <div className="inline-flex sm:hidden h-8 items-center gap-0.5 border border-slate-200/90 dark:border-zinc-800 rounded-full px-0.5 bg-white dark:bg-zinc-900 shadow-2xs shrink-0">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onNavigateMonth(getPrevMonth(currentYearMonth))}
                className="size-6.5 rounded-full text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
                title="Previous Month"
              >
                <ChevronLeft className="size-3.5" />
              </Button>
              <div className="px-1 text-[11px] font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1 select-none whitespace-nowrap">
                <CalendarIcon className="size-3 text-[#0D9488]" />
                <span>{monthLabel.slice(0, 3)} {currentYearMonth.split("-")[0]}</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onNavigateMonth(getNextMonth(currentYearMonth))}
                className="size-6.5 rounded-full text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
                title="Next Month"
              >
                <ChevronRight className="size-3.5" />
              </Button>
            </div>
          )}

          <span className="hidden sm:inline-flex h-8.5 items-center gap-1.5 rounded-full border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs text-slate-500 dark:text-zinc-400 shadow-2xs">
            {activeTab === "summary" ? (
              <span>Per-student attendance totals for the full session</span>
            ) : (
              <span>
                {students.length} students · {workingDays} working days ·{" "}
                <strong className="font-semibold text-[#0D9488] dark:text-teal-400">
                  {overallStats.avg}% avg
                </strong>
              </span>
            )}
          </span>
        </div>
      </div>

      {/* Month Navigation & Slide Controls (ONLY in Register View) */}
      {activeTab === "register" && (
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="hidden sm:flex flex-wrap items-center gap-2">
            {/* Month selector (Desktop) */}
            <div className="inline-flex items-center gap-1 border border-slate-200 dark:border-zinc-800 rounded-full p-0.5 bg-white dark:bg-zinc-950 shadow-2xs">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onNavigateMonth(getPrevMonth(currentYearMonth))}
                className="size-7 rounded-lg text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
                title="Previous Month"
              >
                <ChevronLeft className="size-4" />
              </Button>
              <div className="px-3 text-xs font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 select-none">
                <CalendarIcon className="size-3.5 text-slate-500" />
                {monthLabel}
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onNavigateMonth(getNextMonth(currentYearMonth))}
                className="size-7 rounded-lg text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
                title="Next Month"
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>

            {/* Quick Slide Left / Right Buttons */}
            <div className="hidden sm:inline-flex items-center gap-1 border border-slate-200 dark:border-zinc-800 rounded-full p-0.5 bg-white dark:bg-zinc-950 shadow-2xs select-none">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => scrollGrid("left")}
                disabled={!canScrollLeft}
                className="h-7 px-2.5 rounded-lg text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 gap-1 text-xs disabled:opacity-30 disabled:pointer-events-none select-none"
                title="Slide left"
              >
                <ChevronLeft className="size-3.5" />
                <span className="text-[11px] font-medium hidden sm:inline select-none">Slide Left</span>
              </Button>
              <div className="h-3 w-px bg-slate-200 dark:bg-zinc-800" />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => scrollGrid("right")}
                disabled={!canScrollRight}
                className="h-7 px-2.5 rounded-lg text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 gap-1 text-xs disabled:opacity-30 disabled:pointer-events-none select-none"
                title="Slide right"
              >
                <span className="text-[11px] font-medium hidden sm:inline select-none">Slide Right</span>
                <ChevronRight className="size-3.5" />
              </Button>
            </div>
          </div>

          {/* Search students input */}
          <div className="relative w-full sm:w-64 md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 dark:text-zinc-500 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-8 h-8.5 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs shadow-2xs focus-visible:ring-[#0d9488]"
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
      )}

      {/* Main Content Area */}
      {activeTab === "register" ? (
        /* REGISTER GRID MATCHING IMAGE 2 */
        <div ref={cardRef} className="sticky top-2 lg:top-3 z-20 group bg-white dark:bg-zinc-950 rounded-2xl border border-slate-200/90 dark:border-zinc-800 shadow-xs overflow-hidden">
          {/* Floating Slide Left Button (Desktop only, visible when scrolled right) */}
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollGrid("left")}
              className="hidden sm:flex absolute left-[272px] top-1/2 -translate-y-1/2 z-30 size-9 rounded-full bg-white/95 dark:bg-zinc-900/95 shadow-lg border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 items-center justify-center hover:scale-110 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 transition-all cursor-pointer select-none"
              title="Slide left to see earlier dates"
            >
              <ChevronLeft className="size-5" />
            </button>
          )}

          {/* Floating Slide Right Button (Desktop only, visible when more columns exist) */}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollGrid("right")}
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-30 size-9 rounded-full bg-white/95 dark:bg-zinc-900/95 shadow-lg border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 items-center justify-center hover:scale-110 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 transition-all cursor-pointer select-none"
              title="Slide right to see later dates"
            >
              <ChevronRight className="size-5" />
            </button>
          )}

          <div
            ref={scrollContainerRef}
            className="overflow-auto relative select-none max-h-[calc(100vh-100px)] lg:max-h-[calc(100vh-110px)]"
            style={{ scrollbarWidth: "thin" }}
          >
            <table className="w-full text-left border-separate border-spacing-0 select-none">
              <thead className="sticky top-0 z-30 shadow-xs">
                <tr className="bg-[#e6f4f1] dark:bg-zinc-900 text-xs">
                  {/* # column header */}
                  <th
                    className="sticky top-0 left-0 z-40 bg-[#e6f4f1] dark:bg-zinc-900 text-emerald-800 dark:text-emerald-400 font-bold text-center px-1.5 sm:px-2 py-3 w-8 min-w-[32px] max-w-[32px] sm:w-12 sm:min-w-[48px] sm:max-w-[48px] border-r border-slate-200/80 dark:border-zinc-800 border-b border-slate-200/80 dark:border-zinc-800"
                  >
                    #
                  </th>

                  {/* STUDENTS column header */}
                  <th
                    className="sticky top-0 left-[32px] sm:left-[48px] z-40 bg-[#e6f4f1] dark:bg-zinc-900 text-emerald-800 dark:text-emerald-400 font-bold px-2.5 sm:px-3.5 py-3 w-[140px] min-w-[140px] max-w-[140px] sm:w-[220px] sm:min-w-[220px] sm:max-w-[220px] border-r-2 border-slate-200/90 dark:border-zinc-700 border-b border-slate-200/80 dark:border-zinc-800 shadow-[4px_0_10px_-2px_rgba(0,0,0,0.06)] dark:shadow-[4px_0_10px_-2px_rgba(0,0,0,0.3)] text-[11px] sm:text-xs uppercase tracking-wider"
                  >
                    STUDENTS
                  </th>

                  {/* Day columns */}
                  {days.map((d, dayIdx) => {
                    const isSunday = d.isSunday;
                    const isHoliday = d.isHoliday;
                    const isFirstDay = dayIdx === 0;

                    let colHeaderClass =
                      "sticky top-0 z-30 py-2 text-center border-r border-slate-200/60 dark:border-zinc-800/60 border-b border-slate-200/80 dark:border-zinc-800 ";
                    if (isFirstDay) {
                      colHeaderClass += "w-[56px] min-w-[56px] max-w-[56px] pl-3.5 pr-2 ";
                    } else {
                      colHeaderClass += "w-[42px] min-w-[42px] sm:w-[46px] sm:min-w-[46px] px-1 ";
                    }

                    if (d.isOutsideSession) {
                      colHeaderClass += "bg-slate-100 dark:bg-zinc-900 text-slate-500 ";
                    } else if (isSunday) {
                      colHeaderClass +=
                        "bg-[#fce7f3] dark:bg-rose-950 text-rose-600 dark:text-rose-400 ";
                    } else if (isHoliday) {
                      colHeaderClass +=
                        "bg-[#e0e7ff] dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 ";
                    } else {
                      colHeaderClass += "bg-[#e6f4f1] dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 ";
                    }

                    const isTodayCol =
                      (currentYearMonth === todayYearMonth && d.dayOfMonth === todayDayOfMonth) ||
                      (currentYearMonth === "2026-09" && d.dayOfMonth === 30);

                    return (
                      <th
                        key={`day-${d.date}`}
                        ref={isTodayCol ? todayColRef : undefined}
                        className={colHeaderClass}
                      >
                        <div className="flex flex-col items-center justify-center gap-0.5">
                          <span className="text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                            {d.dayOfWeek}
                          </span>
                          {/* Day number with today green circle highlight matching Image 1 & 2 */}
                          {Boolean(
                            (currentYearMonth === todayYearMonth && d.dayOfMonth === todayDayOfMonth) ||
                            (currentYearMonth === "2026-09" && d.dayOfMonth === 30)
                          ) ? (
                            <span className="size-6 rounded-full bg-[#0f766e] text-white font-bold text-xs flex items-center justify-center shadow-xs mx-auto">
                              {d.dayOfMonth}
                            </span>
                          ) : (
                            <span
                              className={`text-xs font-bold ${
                                isSunday
                                  ? "text-rose-600 dark:text-rose-400"
                                  : isHoliday
                                  ? "text-indigo-600 dark:text-indigo-400"
                                  : "text-slate-900 dark:text-zinc-100"
                              }`}
                            >
                              {d.dayOfMonth}
                            </span>
                          )}

                          {/* Day Column Bulk Action Dropdown matching Image 1 */}
                          {canMark(d) ? (
                            <Popover>
                              <PopoverTrigger asChild>
                                <button
                                  type="button"
                                  className="size-5 rounded-md hover:bg-slate-200/80 dark:hover:bg-zinc-800 flex items-center justify-center text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 transition-colors mx-auto mt-0.5 cursor-pointer focus:outline-hidden"
                                  title={`Options for ${d.date}`}
                                >
                                  <ChevronDown className="size-3" />
                                </button>
                              </PopoverTrigger>
                              <PopoverContent
                                align="center"
                                sideOffset={6}
                                className="w-56 p-2 rounded-2xl bg-white dark:bg-zinc-950 border border-slate-200/90 dark:border-zinc-800 shadow-2xl z-50 text-left"
                              >
                                {/* Popover Header matching Image 1 */}
                                <div className="px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-zinc-300 tracking-wider select-none">
                                  {formatBulkMarkHeader(d)}
                                </div>
                                <div className="border-t border-slate-100 dark:border-zinc-800/80 my-1" />

                                {/* Option 1: Mark all Present */}
                                <button
                                  type="button"
                                  onClick={() => handleBulkMark(d.date, "present")}
                                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors text-left text-xs font-semibold text-slate-800 dark:text-zinc-200 cursor-pointer select-none"
                                >
                                  <div className="size-6 rounded-md bg-[#d1fadf] text-[#027a48] font-bold text-[11px] flex items-center justify-center shrink-0">
                                    P
                                  </div>
                                  <span>Mark all Present</span>
                                </button>

                                {/* Option 2: Mark all Absent */}
                                <button
                                  type="button"
                                  onClick={() => handleBulkMark(d.date, "absent")}
                                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors text-left text-xs font-semibold text-slate-800 dark:text-zinc-200 cursor-pointer select-none"
                                >
                                  <div className="size-6 rounded-md bg-[#e02424] text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                                    A
                                  </div>
                                  <span>Mark all Absent</span>
                                </button>

                                {/* Option 3: Mark all Late */}
                                <button
                                  type="button"
                                  onClick={() => handleBulkMark(d.date, "late")}
                                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors text-left text-xs font-semibold text-slate-800 dark:text-zinc-200 cursor-pointer select-none"
                                >
                                  <div className="size-6 rounded-md bg-[#fef3c7] text-[#b45309] font-bold text-[11px] flex items-center justify-center shrink-0">
                                    L
                                  </div>
                                  <span>Mark all Late</span>
                                </button>

                                {/* Divider */}
                                <div className="border-t border-slate-100 dark:border-zinc-800/80 my-1" />

                                {/* Option 4: Reset changes for this day */}
                                <button
                                  type="button"
                                  onClick={() => handleBulkMark(d.date, "none")}
                                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-rose-50/60 dark:hover:bg-rose-950/20 transition-colors text-left text-xs font-semibold text-[#991b1b] dark:text-rose-400 cursor-pointer select-none"
                                >
                                  <Trash2 className="size-4 text-[#991b1b] dark:text-rose-400 shrink-0 ml-1 mr-1" />
                                  <span>Reset changes for this day</span>
                                </button>
                              </PopoverContent>
                            </Popover>
                          ) : (
                            <div className="size-5" />
                          )}
                        </div>
                      </th>
                    );
                  })}

                  {/* Monthly Summary Columns matching Image 1 */}
                  <th className="sticky top-0 z-30 py-2.5 px-1.5 text-center font-bold text-xs text-[#0f766e] dark:text-emerald-400 border-l-2 border-[#0f766e]/30 dark:border-emerald-700/50 border-r border-slate-200/80 dark:border-zinc-800 border-b border-slate-200/80 dark:border-zinc-800 w-[64px] min-w-[64px] bg-[#e6f4f1] dark:bg-zinc-900">
                    Present
                  </th>
                  <th className="sticky top-0 z-30 py-2.5 px-1.5 text-center font-bold text-xs text-[#0f766e] dark:text-emerald-400 border-r border-slate-200/80 dark:border-zinc-800 border-b border-slate-200/80 dark:border-zinc-800 w-[50px] min-w-[50px] bg-[#e6f4f1] dark:bg-zinc-900">
                    Late
                  </th>
                  <th className="sticky top-0 z-30 py-2.5 px-1.5 text-center font-bold text-xs text-[#0f766e] dark:text-emerald-400 border-r border-slate-200/80 dark:border-zinc-800 border-b border-slate-200/80 dark:border-zinc-800 w-[54px] min-w-[54px] bg-[#e6f4f1] dark:bg-zinc-900">
                    Leave
                  </th>
                  <th className="sticky top-0 z-30 py-2.5 px-1.5 text-center font-bold text-xs text-[#0f766e] dark:text-emerald-400 border-r border-slate-200/80 dark:border-zinc-800 border-b border-slate-200/80 dark:border-zinc-800 w-[58px] min-w-[58px] bg-[#e6f4f1] dark:bg-zinc-900">
                    Absent
                  </th>
                  <th className="sticky top-0 z-30 py-2.5 px-1.5 text-center font-bold text-xs text-[#0f766e] dark:text-emerald-400 border-r border-slate-200/80 dark:border-zinc-800 border-b border-slate-200/80 dark:border-zinc-800 w-[50px] min-w-[50px] bg-[#e6f4f1] dark:bg-zinc-900">
                    %
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                {loadingStudents ? (
                  Array.from({ length: 10 }).map((_, i) => (
                    <tr key={`skel-s-${i}`}>
                      <td className="sticky left-0 bg-white dark:bg-zinc-950 px-1.5 sm:px-2 py-3 text-center w-8 min-w-[32px] max-w-[32px] sm:w-12 sm:min-w-[48px] sm:max-w-[48px] border-r border-slate-200 dark:border-zinc-800 border-b border-slate-100 dark:border-zinc-800/60">
                        <Skeleton className="h-4 w-4 mx-auto" />
                      </td>
                      <td className="sticky left-[32px] sm:left-[48px] bg-white dark:bg-zinc-950 px-2.5 sm:px-3.5 py-3 w-[140px] min-w-[140px] max-w-[140px] sm:w-[220px] sm:min-w-[220px] sm:max-w-[220px] border-r-2 border-slate-200 dark:border-zinc-800 border-b border-slate-100 dark:border-zinc-800/60 shadow-[4px_0_10px_-2px_rgba(0,0,0,0.06)]">
                        <div className="flex items-center gap-2 min-w-0">
                          <Skeleton className="hidden sm:block size-7 rounded-full shrink-0" />
                          <Skeleton className="h-3.5 w-24 sm:w-28 rounded-full" />
                        </div>
                      </td>
                      {days.map((d, dayIdx) => (
                        <td
                          key={d.date}
                          className={`py-3 text-center border-r border-slate-100 dark:border-zinc-800/60 border-b border-slate-100 dark:border-zinc-800/60 ${
                            dayIdx === 0
                              ? "w-[56px] min-w-[56px] max-w-[56px] pl-3.5 pr-2"
                              : "w-[42px] min-w-[42px] sm:w-[46px] sm:min-w-[46px] px-1"
                          }`}
                        >
                          <Skeleton className="size-6 rounded-md mx-auto" />
                        </td>
                      ))}
                      {/* Summary column skeletons */}
                      <td className="py-3 px-1.5 text-center border-l-2 border-[#0f766e]/30 dark:border-emerald-700/50 border-r border-slate-100 dark:border-zinc-800/60 border-b border-slate-100 dark:border-zinc-800/60 w-[64px] min-w-[64px]">
                        <Skeleton className="h-4 w-6 mx-auto" />
                      </td>
                      <td className="py-3 px-1 text-center border-r border-slate-100 dark:border-zinc-800/60 border-b border-slate-100 dark:border-zinc-800/60 w-[50px] min-w-[50px]">
                        <Skeleton className="h-4 w-5 mx-auto" />
                      </td>
                      <td className="py-3 px-1 text-center border-r border-slate-100 dark:border-zinc-800/60 border-b border-slate-100 dark:border-zinc-800/60 w-[54px] min-w-[54px]">
                        <Skeleton className="h-4 w-5 mx-auto" />
                      </td>
                      <td className="py-3 px-1 text-center border-r border-slate-100 dark:border-zinc-800/60 border-b border-slate-100 dark:border-zinc-800/60 w-[58px] min-w-[58px]">
                        <Skeleton className="h-4 w-5 mx-auto" />
                      </td>
                      <td className="py-3 px-1 text-center border-r border-slate-100 dark:border-zinc-800/60 border-b border-slate-100 dark:border-zinc-800/60 w-[50px] min-w-[50px]">
                        <Skeleton className="h-4 w-7 mx-auto" />
                      </td>
                    </tr>
                  ))
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={days.length + 2 + 5}
                      className="py-16 text-center text-sm text-slate-500 dark:text-zinc-400"
                    >
                      No students found in {classTitle}
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student, idx) => {
                    const avatarTint = AVATAR_COLORS[idx % AVATAR_COLORS.length];
                    const initials = getInitials(student.name);
                    const summary = studentSummaries.get(student.id);

                    return (
                      <tr
                        key={student.id}
                        className="hover:bg-slate-50/60 dark:hover:bg-zinc-900/30 transition-colors group"
                      >
                        {/* Index column (#) */}
                        <td className="sticky left-0 z-10 bg-white group-hover:bg-slate-50/95 dark:bg-zinc-950 dark:group-hover:bg-zinc-900 text-center text-[11px] sm:text-[12px] font-medium text-slate-500 dark:text-zinc-400 px-1.5 sm:px-2 py-2 w-8 min-w-[32px] max-w-[32px] sm:w-12 sm:min-w-[48px] sm:max-w-[48px] border-r border-slate-200/80 dark:border-zinc-800 border-b border-slate-100 dark:border-zinc-800/60 h-11">
                          {idx + 1}
                        </td>

                        {/* Student Details column */}
                        <td className="sticky left-[32px] sm:left-[48px] z-10 bg-white group-hover:bg-slate-50/95 dark:bg-zinc-950 dark:group-hover:bg-zinc-900 px-2.5 sm:px-3.5 py-2 w-[140px] min-w-[140px] max-w-[140px] sm:w-[220px] sm:min-w-[220px] sm:max-w-[220px] border-r-2 border-slate-200/90 dark:border-zinc-700 border-b border-slate-100 dark:border-zinc-800/60 shadow-[4px_0_10px_-2px_rgba(0,0,0,0.06)] dark:shadow-[4px_0_10px_-2px_rgba(0,0,0,0.3)] whitespace-nowrap h-11">
                          <div className="flex items-center justify-between gap-2 h-7">
                            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                              <span
                                className={`hidden sm:flex size-7 rounded-full ${avatarTint} items-center justify-center font-bold text-[10px] shrink-0`}
                              >
                                {initials}
                              </span>
                              <span
                                title={student.name}
                                className="text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate max-w-[120px] sm:max-w-[130px]"
                              >
                                {student.name}
                              </span>
                            </div>

                            {/* Roll number pill badge */}
                            {student.rollNumber && (
                              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 shrink-0">
                                {student.rollNumber}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Day cells */}
                        {days.map((d, dayIdx) => {
                          const isSunday = d.isSunday;
                          const isHoliday = d.isHoliday;
                          const isOutsideSession = d.isOutsideSession;
                          const isFirstDay = dayIdx === 0;
                          const cellKey = `${student.id}_${d.date}`;
                          const status = attendanceMap.get(cellKey);
                          const isUnsaved = unsavedEdits[cellKey] !== undefined;
                          const cellWidthClass = isFirstDay
                            ? "w-[56px] min-w-[56px] max-w-[56px] pl-3.5 pr-2 py-1.5"
                            : "w-[42px] min-w-[42px] sm:w-[46px] sm:min-w-[46px] px-1 py-1.5";

                          // 1. Outside academic session column (matching Image 2 & Image 3)
                          if (isOutsideSession) {
                            const spanCount = Math.min(6, filteredStudents.length);
                            if (idx === 0) {
                              return (
                                <td
                                  key={cellKey}
                                  rowSpan={spanCount}
                                  className={`${cellWidthClass} text-center bg-[repeating-linear-gradient(45deg,#edf4f9,#edf4f9_6px,#e4edf5_6px,#e4edf5_12px)] dark:bg-[repeating-linear-gradient(45deg,#0c141d,#0c141d_6px,#131f2d_6px,#131f2d_12px)] border-r border-slate-200/50 dark:border-zinc-800/50 border-b border-slate-100 dark:border-zinc-800/60 select-none align-middle p-0`}
                                >
                                  <div className="[writing-mode:vertical-rl] rotate-180 text-[8.5px] font-bold tracking-widest text-[#3b6998] dark:text-[#7ba1c7] uppercase select-none mx-auto py-2 whitespace-nowrap">
                                    OUTSIDE ACADEMIC SESSION
                                  </div>
                                </td>
                              );
                            }
                            if (idx < spanCount) {
                              return null;
                            }
                            return (
                              <td
                                key={cellKey}
                                className={`${cellWidthClass} text-center bg-[repeating-linear-gradient(45deg,#edf4f9,#edf4f9_6px,#e4edf5_6px,#e4edf5_12px)] dark:bg-[repeating-linear-gradient(45deg,#0c141d,#0c141d_6px,#131f2d_6px,#131f2d_12px)] border-r border-slate-200/50 dark:border-zinc-800/50 border-b border-slate-100 dark:border-zinc-800/60 select-none h-11`}
                              >
                                <div className="size-6 sm:size-7 mx-auto" />
                              </td>
                            );
                          }

                          // 2. Sunday column
                          if (isSunday) {
                            const sundaySpan = Math.min(2, filteredStudents.length);
                            if (idx === 0) {
                              return (
                                <td
                                  key={cellKey}
                                  rowSpan={sundaySpan}
                                  className={`${cellWidthClass} text-center bg-rose-50/40 dark:bg-rose-950/10 border-r border-slate-200/40 dark:border-zinc-800/40 border-b border-slate-100 dark:border-zinc-800/60 align-middle p-0`}
                                >
                                  <div className="[writing-mode:vertical-rl] rotate-180 text-[8.5px] font-bold tracking-widest text-rose-400/90 uppercase select-none mx-auto py-1">
                                    SUNDAY
                                  </div>
                                </td>
                              );
                            }
                            if (idx < sundaySpan) {
                              return null;
                            }
                            return (
                              <td
                                key={cellKey}
                                className={`${cellWidthClass} text-center bg-rose-50/40 dark:bg-rose-950/10 border-r border-slate-200/40 dark:border-zinc-800/40 border-b border-slate-100 dark:border-zinc-800/60 h-11`}
                              >
                                <div className="size-6 sm:size-7 mx-auto" />
                              </td>
                            );
                          }

                          // 3. Holiday column
                          if (isHoliday) {
                            const holidaySpan = Math.min(3, filteredStudents.length);
                            if (idx === 0) {
                              return (
                                <td
                                  key={cellKey}
                                  rowSpan={holidaySpan}
                                  className={`${cellWidthClass} text-center bg-indigo-50/40 dark:bg-indigo-950/10 border-r border-slate-200/40 dark:border-zinc-800/40 border-b border-slate-100 dark:border-zinc-800/60 align-middle p-0`}
                                >
                                  <div className="[writing-mode:vertical-rl] rotate-180 text-[8.5px] font-bold tracking-widest text-indigo-500/90 uppercase select-none mx-auto py-1">
                                    {d.holidayName || "HOLIDAY"}
                                  </div>
                                </td>
                              );
                            }
                            if (idx < holidaySpan) {
                              return null;
                            }
                            return (
                              <td
                                key={cellKey}
                                className={`${cellWidthClass} text-center bg-indigo-50/40 dark:bg-indigo-950/10 border-r border-slate-200/40 dark:border-zinc-800/40 border-b border-slate-100 dark:border-zinc-800/60 h-11`}
                              >
                                <div className="size-6 sm:size-7 mx-auto" />
                              </td>
                            );
                          }

                          // 4. Regular working day cell with status selector popover matching Image 2 & 3
                          return (
                            <td
                              key={cellKey}
                              className={`${cellWidthClass} text-center border-r border-slate-200/50 dark:border-zinc-800/50 border-b border-slate-100 dark:border-zinc-800/60 overflow-visible h-11`}
                            >
                              <Popover
                                open={activePickerKey === cellKey}
                                onOpenChange={(open) => {
                                  if (isSaving) return;
                                  setActivePickerKey(open ? cellKey : null);
                                }}
                              >
                                <PopoverTrigger asChild>
                                  <button
                                    type="button"
                                    disabled={isSaving || !canMark(d)}
                                    title={periodDates?.includes(d.date) ? "Recorded from the timetable" : `${student.name} - ${d.date}: ${
                                      status ? status.toUpperCase() : "Unmarked (click to select)"
                                    }`}
                                    className="relative focus:outline-hidden transition-transform active:scale-90 select-none cursor-pointer block mx-auto"
                                  >
                                    {status === "present" ? (
                                      <div className="size-6 sm:size-7 rounded-md bg-[#dcfce7] dark:bg-emerald-950/60 text-[#0f766e] dark:text-emerald-300 font-bold text-[11px] flex items-center justify-center shadow-2xs hover:bg-emerald-200/80 transition-colors mx-auto">
                                        P
                                      </div>
                                    ) : status === "absent" ? (
                                      <div className="size-6 sm:size-7 rounded-md bg-[#dc2626] text-white font-bold text-[11px] flex items-center justify-center shadow-2xs hover:bg-rose-700 transition-colors mx-auto">
                                        A
                                      </div>
                                    ) : status === "late" ? (
                                      <div className="size-6 sm:size-7 rounded-md bg-[#fef3c7] dark:bg-amber-950/60 text-[#78350f] dark:text-amber-300 font-bold text-[11px] flex items-center justify-center shadow-2xs hover:bg-amber-200/80 transition-colors mx-auto">
                                        L
                                      </div>
                                    ) : status === "halfDay" ? (
                                      <div className="size-6 sm:size-7 rounded-md bg-[#f3e8ff] dark:bg-purple-950/60 text-[#7e22ce] dark:text-purple-300 font-bold text-[11px] flex items-center justify-center shadow-2xs hover:bg-purple-200/80 transition-colors mx-auto">
                                        ½
                                      </div>
                                    ) : status === "leave" ? (
                                      <div className="size-6 sm:size-7 rounded-md bg-[#dbeafe] dark:bg-blue-950/60 text-[#1d4ed8] dark:text-blue-300 font-bold text-[10px] flex items-center justify-center shadow-2xs hover:bg-blue-200/80 transition-colors mx-auto">
                                        LV
                                      </div>
                                    ) : (
                                      /* Dashed box matching Image 2 */
                                      <div className="size-6 sm:size-7 rounded-md border-2 border-dashed border-slate-300 dark:border-zinc-700 hover:border-emerald-500 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30 transition-all flex items-center justify-center mx-auto" />
                                    )}

                                    {/* Unsaved indicator dot matching Image 3 */}
                                    {isUnsaved && (
                                      <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-[#854d0e] border-2 border-white dark:border-zinc-950 shadow-xs z-10 pointer-events-none" />
                                    )}
                                  </button>
                                </PopoverTrigger>

                                {/* Floating status selector matching Image 2 */}
                                <PopoverContent
                                  align="center"
                                  side="top"
                                  sideOffset={8}
                                  className="w-auto p-2.5 rounded-2xl bg-white dark:bg-zinc-950 border border-slate-200/90 dark:border-zinc-800 shadow-[0_12px_40px_rgba(0,0,0,0.16)] z-50 flex items-center gap-2"
                                >
                                  {/* 1. Present */}
                                  <button
                                    type="button"
                                    onClick={() => handleCellStatusSelect(student.id, d.date, "present")}
                                    className="w-14 h-16 rounded-xl bg-[#dcfce7] dark:bg-emerald-950/70 flex flex-col items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
                                  >
                                    <div className="size-7 rounded-lg bg-[#065f46] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                                      P
                                    </div>
                                    <span className="text-[11px] font-bold text-[#065f46] dark:text-emerald-300">
                                      Present
                                    </span>
                                  </button>

                                  {/* 2. Absent */}
                                  <button
                                    type="button"
                                    onClick={() => handleCellStatusSelect(student.id, d.date, "absent")}
                                    className="w-14 h-16 rounded-xl bg-[#dc2626] dark:bg-rose-700 flex flex-col items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
                                  >
                                    <div className="size-7 rounded-lg bg-white text-[#dc2626] font-bold text-xs flex items-center justify-center shadow-xs">
                                      A
                                    </div>
                                    <span className="text-[11px] font-bold text-white">
                                      Absent
                                    </span>
                                  </button>

                                  {/* 3. Late */}
                                  <button
                                    type="button"
                                    onClick={() => handleCellStatusSelect(student.id, d.date, "late")}
                                    className="w-14 h-16 rounded-xl bg-[#fef3c7] dark:bg-amber-950/70 flex flex-col items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
                                  >
                                    <div className="size-7 rounded-lg bg-[#854d0e] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                                      L
                                    </div>
                                    <span className="text-[11px] font-bold text-[#854d0e] dark:text-amber-300">
                                      Late
                                    </span>
                                  </button>

                                  {/* 4. Half day */}
                                  <button
                                    type="button"
                                    onClick={() => handleCellStatusSelect(student.id, d.date, "halfDay")}
                                    className="w-14 h-16 rounded-xl bg-[#ede9fe] dark:bg-purple-950/70 flex flex-col items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
                                  >
                                    <div className="size-7 rounded-lg bg-[#7c3aed] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                                      ½
                                    </div>
                                    <span className="text-[11px] font-bold text-[#7c3aed] dark:text-purple-300">
                                      Half day
                                    </span>
                                  </button>

                                  {/* 5. Leave */}
                                  <button
                                    type="button"
                                    onClick={() => handleCellStatusSelect(student.id, d.date, "leave")}
                                    className="w-14 h-16 rounded-xl bg-[#dbeafe] dark:bg-blue-950/70 flex flex-col items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
                                  >
                                    <div className="size-7 rounded-lg bg-[#1d4ed8] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                                      LV
                                    </div>
                                    <span className="text-[11px] font-bold text-[#1d4ed8] dark:text-blue-300">
                                      Leave
                                    </span>
                                  </button>
                                </PopoverContent>
                              </Popover>
                            </td>
                          );
                        })}

                        {/* 5 Monthly Summary columns for this student matching Image 1 */}
                        <td className="py-2 px-1 text-center font-bold text-xs text-slate-800 dark:text-zinc-200 border-l-2 border-[#0f766e]/30 dark:border-emerald-700/50 border-r border-slate-100 dark:border-zinc-800/60 border-b border-slate-100 dark:border-zinc-800/60 w-[64px] min-w-[64px] h-11">
                          {summary?.present ?? 0}
                        </td>
                        <td
                          className={`py-2 px-1 text-center text-xs font-bold border-r border-slate-100 dark:border-zinc-800/60 border-b border-slate-100 dark:border-zinc-800/60 w-[50px] min-w-[50px] h-11 ${
                            (summary?.late ?? 0) > 0
                              ? "text-amber-700 dark:text-amber-400"
                              : "text-slate-400 dark:text-zinc-500 font-bold"
                          }`}
                        >
                          {summary?.late ?? 0}
                        </td>
                        <td
                          className={`py-2 px-1 text-center text-xs font-bold border-r border-slate-100 dark:border-zinc-800/60 border-b border-slate-100 dark:border-zinc-800/60 w-[54px] min-w-[54px] h-11 ${
                            (summary?.leave ?? 0) > 0
                              ? "text-blue-700 dark:text-blue-400"
                              : "text-slate-400 dark:text-zinc-500 font-bold"
                          }`}
                        >
                          {summary?.leave ?? 0}
                        </td>
                        <td
                          className={`py-2 px-1 text-center text-xs font-bold border-r border-slate-100 dark:border-zinc-800/60 border-b border-slate-100 dark:border-zinc-800/60 w-[58px] min-w-[58px] h-11 ${
                            (summary?.absent ?? 0) > 0
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-slate-400 dark:text-zinc-500 font-bold"
                          }`}
                        >
                          {summary?.absent ?? 0}
                        </td>
                        <td className="py-2 px-1 text-center font-bold text-xs text-[#991b1b] dark:text-rose-400 border-r border-slate-100 dark:border-zinc-800/60 border-b border-slate-100 dark:border-zinc-800/60 w-[50px] min-w-[50px] h-11">
                          {summary?.rate ?? 0}%
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>

              {/* Present each day table footer matching user image (media_1790778610047.png) */}
              <tfoot className="bg-[#e6f4f1]/80 dark:bg-emerald-950/40 text-xs">
                <tr>
                  <td
                    colSpan={2}
                    className="sticky left-0 z-20 bg-[#e6f4f1] dark:bg-emerald-950/90 text-[#0f766e] dark:text-emerald-300 font-bold px-4 py-2.5 text-xs border-r-2 border-slate-200/90 dark:border-zinc-700 border-t border-slate-200/80 dark:border-zinc-800 shadow-[4px_0_10px_-2px_rgba(0,0,0,0.06)]"
                  >
                    Present each day
                  </td>
                  {days.map((d, dayIdx) => {
                    const isFirstDay = dayIdx === 0;
                    const cellWidthClass = isFirstDay
                      ? "w-[56px] min-w-[56px] max-w-[56px] pl-3.5 pr-2 py-2.5"
                      : "w-[42px] min-w-[42px] sm:w-[46px] sm:min-w-[46px] px-1 py-2.5";

                    if (d.isOutsideSession || d.isSunday) {
                      return (
                        <td
                          key={`foot-${d.date}`}
                          className={`${cellWidthClass} text-center border-r border-slate-200/60 dark:border-zinc-800/60 border-t border-slate-200/80 dark:border-zinc-800`}
                        />
                      );
                    }

                    const presentCount = dailyPresentCounts.get(d.date) ?? 0;
                    return (
                      <td
                        key={`foot-${d.date}`}
                        className={`${cellWidthClass} text-center font-bold text-xs text-slate-800 dark:text-zinc-200 border-r border-slate-200/60 dark:border-zinc-800/60 border-t border-slate-200/80 dark:border-zinc-800`}
                      >
                        {presentCount}
                      </td>
                    );
                  })}
                  {/* Summary columns footer cells */}
                  <td className="py-2.5 px-1 text-center font-bold text-xs text-slate-800 dark:text-zinc-200 border-l-2 border-[#0f766e]/30 dark:border-emerald-700/50 border-r border-slate-200/80 dark:border-zinc-800 border-t border-slate-200/80 dark:border-zinc-800 w-[64px] min-w-[64px]">
                    {overallStats.totalPresent}
                  </td>
                  <td className="py-2.5 px-1 text-center font-bold text-xs text-slate-400 dark:text-zinc-500 border-r border-slate-200/80 dark:border-zinc-800 border-t border-slate-200/80 dark:border-zinc-800 w-[50px] min-w-[50px]">
                    0
                  </td>
                  <td className="py-2.5 px-1 text-center font-bold text-xs text-slate-400 dark:text-zinc-500 border-r border-slate-200/80 dark:border-zinc-800 border-t border-slate-200/80 dark:border-zinc-800 w-[54px] min-w-[54px]">
                    0
                  </td>
                  <td className="py-2.5 px-1 text-center font-bold text-xs text-slate-400 dark:text-zinc-500 border-r border-slate-200/80 dark:border-zinc-800 border-t border-slate-200/80 dark:border-zinc-800 w-[58px] min-w-[58px]">
                    0
                  </td>
                  <td className="py-2.5 px-1 text-center font-bold text-xs text-[#991b1b] dark:text-rose-400 border-r border-slate-200/80 dark:border-zinc-800 border-t border-slate-200/80 dark:border-zinc-800 w-[50px] min-w-[50px]">
                    {overallStats.avg}%
                  </td>
                </tr>
              </tfoot>
            </table>

            {/* Attendance Legend at bottom of register matching Image 1 & 4 */}
            <div className="sticky left-0 w-full min-w-full flex flex-wrap items-center justify-between gap-y-3 gap-x-6 px-4 py-3 border-t border-slate-100 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 text-xs text-slate-600 dark:text-zinc-400 select-none">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 select-none">
                {/* Present */}
                <div className="flex items-center gap-1.5">
                  <span className="size-5 rounded-md bg-[#dcfce7] dark:bg-emerald-950/60 text-[#0f766e] dark:text-emerald-300 font-bold text-[10px] flex items-center justify-center">
                    P
                  </span>
                  <span className="text-[11px] font-medium text-slate-700 dark:text-zinc-300">Present</span>
                </div>

                {/* Late */}
                <div className="flex items-center gap-1.5">
                  <span className="size-5 rounded-md bg-[#fef3c7] dark:bg-amber-950/60 text-[#78350f] dark:text-amber-300 font-bold text-[10px] flex items-center justify-center">
                    L
                  </span>
                  <span className="text-[11px] font-medium text-slate-700 dark:text-zinc-300">Late</span>
                </div>

                {/* Half day */}
                <div className="flex items-center gap-1.5">
                  <span className="size-5 rounded-md bg-[#f3e8ff] dark:bg-purple-950/60 text-[#7e22ce] dark:text-purple-300 font-bold text-[10px] flex items-center justify-center">
                    ½
                  </span>
                  <span className="text-[11px] font-medium text-slate-700 dark:text-zinc-300">Half day</span>
                </div>

                {/* Leave */}
                <div className="flex items-center gap-1.5">
                  <span className="size-5 rounded-md bg-[#dbeafe] dark:bg-blue-950/60 text-[#1d4ed8] dark:text-blue-300 font-bold text-[9px] flex items-center justify-center">
                    LV
                  </span>
                  <span className="text-[11px] font-medium text-slate-700 dark:text-zinc-300">Leave</span>
                </div>

                {/* Absent */}
                <div className="flex items-center gap-1.5">
                  <span className="size-5 rounded-md bg-[#dc2626] text-white font-bold text-[10px] flex items-center justify-center">
                    A
                  </span>
                  <span className="text-[11px] font-medium text-slate-700 dark:text-zinc-300">Absent</span>
                </div>

                {/* Week off */}
                <div className="flex items-center gap-1.5">
                  <span className="px-1 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 font-bold text-[9px] flex items-center justify-center">
                    WO
                  </span>
                  <span className="text-[11px] font-medium text-slate-700 dark:text-zinc-300">Week off</span>
                </div>

                {/* Holiday */}
                <div className="flex items-center gap-1.5">
                  <span className="px-1 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold text-[9px] flex items-center justify-center">
                    HO
                  </span>
                  <span className="text-[11px] font-medium text-slate-700 dark:text-zinc-300">Holiday</span>
                </div>

                {/* Not marked */}
                <div className="flex items-center gap-1.5">
                  <span className="size-5 rounded-md border-2 border-dashed border-slate-300 dark:border-zinc-700 inline-block" />
                  <span className="text-[11px] font-medium text-slate-700 dark:text-zinc-300">Not marked</span>
                </div>

                {/* Outside the session */}
                <div className="flex items-center gap-1.5">
                  <span className="size-5 rounded-md bg-[repeating-linear-gradient(45deg,#e2e8f0,#e2e8f0_3px,#cbd5e1_3px,#cbd5e1_6px)] dark:bg-[repeating-linear-gradient(45deg,#1e293b,#1e293b_3px,#334155_3px,#334155_6px)] inline-block" />
                  <span className="text-[11px] font-medium text-slate-700 dark:text-zinc-300">Outside the session</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 dark:text-zinc-500 italic select-none">
                Click a day to mark it · click a name to open that student&apos;s register
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* SUMMARY TAB VIEW */
        <div className="space-y-4">
          {/* 4 KPI Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Card 1: Total students */}
            <div className="bg-white dark:bg-zinc-950 p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400 text-xs font-medium">
                <Users className="size-4 text-slate-400" />
                <span>Total students</span>
              </div>
              <div className="mt-2.5">
                <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
                  {students.length}
                </div>
                <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                  Enrolled this session
                </div>
              </div>
            </div>

            {/* Card 2: Class average */}
            <div className="bg-white dark:bg-zinc-950 p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400 text-xs font-medium">
                <Percent className="size-4 text-slate-400" />
                <span>Class average</span>
              </div>
              <div className="mt-2.5">
                <div
                  className={`text-2xl font-bold tracking-tight ${
                    sessionKpis.classAvg >= 75
                      ? "text-[#0D9488] dark:text-teal-400"
                      : "text-[#8B1A1A] dark:text-rose-400"
                  }`}
                >
                  {sessionKpis.classAvg.toFixed(1)}%
                </div>
                <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                  {sessionKpis.classAvg < 75 ? "Below benchmark" : "On track"}
                </div>
              </div>
            </div>

            {/* Card 3: Above 90% */}
            <div className="bg-white dark:bg-zinc-950 p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400 text-xs font-medium">
                <TrendingUp className="size-4 text-slate-400" />
                <span>Above 90%</span>
              </div>
              <div className="mt-2.5">
                <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
                  {sessionKpis.above90Count}
                </div>
                <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                  {sessionKpis.above90Pct.toFixed(1)}% of class
                </div>
              </div>
            </div>

            {/* Card 4: Below 75% */}
            <div className="bg-white dark:bg-zinc-950 p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400 text-xs font-medium">
                <AlertTriangle className="size-4 text-slate-400" />
                <span>Below 75%</span>
              </div>
              <div className="mt-2.5">
                <div className="text-2xl font-bold tracking-tight text-[#8B1A1A] dark:text-rose-400">
                  {sessionKpis.below75Count}
                </div>
                <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                  {sessionKpis.below75Pct.toFixed(1)}% of class
                </div>
              </div>
            </div>
          </div>

          {/* Search by name/roll + Sort Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 dark:text-zinc-500 pointer-events-none" />
              <Input
                type="text"
                placeholder="Search by name or roll number..."
                value={summarySearch}
                onChange={(e) => setSummarySearch(e.target.value)}
                className="pl-10 pr-9 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-200 placeholder:text-slate-400 shadow-2xs focus-visible:ring-[#0d9488]"
              />
              {summarySearch.length > 0 && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSummarySearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex size-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Sort Select: ↕ Roll number ˅ */}
            <Select
              value={summarySort}
              onValueChange={(val) => setSummarySort(val as any)}
            >
              <SelectTrigger
                size="sm"
                className="h-10 rounded-full border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3.5 text-xs font-medium text-slate-700 dark:text-zinc-200 shadow-2xs"
              >
                <ArrowUpDown className="size-3.5 text-slate-500 mr-1" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end" className="w-56 rounded-2xl p-1">
                <SelectItem value="roll-asc" className="rounded-xl text-xs">
                  Roll number
                </SelectItem>
                <SelectItem value="roll-desc" className="rounded-xl text-xs">
                  Roll number (Desc)
                </SelectItem>
                <SelectItem value="name-asc" className="rounded-xl text-xs">
                  Student Name (A-Z)
                </SelectItem>
                <SelectItem value="name-desc" className="rounded-xl text-xs">
                  Student Name (Z-A)
                </SelectItem>
                <SelectItem value="rate-desc" className="rounded-xl text-xs">
                  Attendance % (High to Low)
                </SelectItem>
                <SelectItem value="rate-asc" className="rounded-xl text-xs">
                  Attendance % (Low to High)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Full Academic Session Student Summary Table matching Image 1 */}
          <div className="bg-white dark:bg-zinc-950 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 dark:bg-zinc-900/60 border-b border-slate-200/80 dark:border-zinc-800 text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                    <th className="pl-6 py-3.5 w-12 text-center">#</th>
                    <th className="px-4 py-3.5 text-left">STUDENT</th>
                    <th className="px-4 py-3.5 text-center">TOTAL</th>
                    <th className="px-4 py-3.5 text-center">UNMARKED</th>
                    <th className="px-4 py-3.5 text-center">PRESENT</th>
                    <th className="px-4 py-3.5 text-center">ABSENT</th>
                    <th className="px-4 py-3.5 text-center">LATE</th>
                    <th className="px-4 py-3.5 text-center">HALF DAY</th>
                    <th className="px-4 py-3.5 text-center">LEAVE</th>
                    <th className="px-4 py-3.5 text-center">ATTENDANCE %</th>
                    <th className="pr-6 py-3.5 w-10 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                  {filteredAndSortedSummary.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="py-12 text-center text-xs text-slate-500 dark:text-zinc-400">
                        No students found matching your search.
                      </td>
                    </tr>
                  ) : (
                    filteredAndSortedSummary.map((row, idx) => {
                      const rateBadgeClass =
                        row.rate >= 90
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300"
                          : row.rate >= 75
                          ? "bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/40 dark:text-blue-300"
                          : "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300";

                      return (
                        <tr
                          key={row.student.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-zinc-900/40 transition-colors group"
                        >
                          {/* Index # */}
                          <td className="pl-6 py-4 text-center text-xs text-slate-500 dark:text-zinc-400 font-normal">
                            {idx + 1}
                          </td>

                          {/* Student Info: Avatar + Name + Roll */}
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <span className="size-8 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300 flex items-center justify-center font-bold text-xs shrink-0 select-none">
                                {row.initials}
                              </span>
                              <div>
                                <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                                  {row.student.name}
                                </div>
                                <div className="text-[11px] text-slate-400 dark:text-zinc-500 mt-0.5">
                                  {row.student.rollNumber
                                    ? `Roll #${row.student.rollNumber}`
                                    : "Roll —"}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Total */}
                          <td className="px-4 py-4 text-center text-xs font-bold text-slate-900 dark:text-zinc-100">
                            {row.total}
                          </td>

                          {/* Unmarked */}
                          <td className="px-4 py-4 text-center text-xs font-bold text-[#9A3412] dark:text-amber-500">
                            {row.unmarked}
                          </td>

                          {/* Present */}
                          <td className="px-4 py-4 text-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            {row.present > 0 ? row.present : "—"}
                          </td>

                          {/* Absent */}
                          <td
                            className={`px-4 py-4 text-center text-xs ${
                              row.absent > 0
                                ? "font-bold text-rose-600 dark:text-rose-400"
                                : "font-medium text-slate-300 dark:text-zinc-600"
                            }`}
                          >
                            {row.absent > 0 ? row.absent : "—"}
                          </td>

                          {/* Late */}
                          <td
                            className={`px-4 py-4 text-center text-xs ${
                              row.late > 0
                                ? "font-bold text-amber-600 dark:text-amber-400"
                                : "font-medium text-slate-300 dark:text-zinc-600"
                            }`}
                          >
                            {row.late > 0 ? row.late : "—"}
                          </td>

                          {/* Half Day */}
                          <td
                            className={`px-4 py-4 text-center text-xs ${
                              row.halfDay > 0
                                ? "font-bold text-blue-600 dark:text-blue-400"
                                : "font-medium text-slate-300 dark:text-zinc-600"
                            }`}
                          >
                            {row.halfDay > 0 ? row.halfDay : "—"}
                          </td>

                          {/* Leave */}
                          <td
                            className={`px-4 py-4 text-center text-xs ${
                              row.leave > 0
                                ? "font-bold text-slate-800 dark:text-zinc-200"
                                : "font-medium text-slate-300 dark:text-zinc-600"
                            }`}
                          >
                            {row.leave > 0 ? row.leave : "—"}
                          </td>

                          {/* Attendance % Pill */}
                          <td className="px-4 py-4 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center justify-center min-w-[56px] px-2.5 py-0.5 rounded-full text-xs font-semibold border ${rateBadgeClass}`}
                            >
                              {row.rate.toFixed(1)}%
                            </span>
                          </td>

                          {/* Row chevron */}
                          <td className="pr-6 py-4 text-right">
                            <ChevronRight className="size-4 text-slate-300 dark:text-zinc-600 group-hover:text-slate-600 dark:group-hover:text-zinc-300 transition-colors ml-auto" />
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
      )}

      {/* Floating Bottom Bar matching Image 4 (visible when unsaved changes exist in register view) */}
      {activeTab === "register" && unsavedCount > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 bg-white dark:bg-zinc-950 border border-slate-200/90 dark:border-zinc-800 shadow-2xl rounded-full px-4 py-2 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4">
          {/* Amber badge with count */}
          <div className="size-6 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-bold text-xs flex items-center justify-center shrink-0">
            {unsavedCount}
          </div>

          {/* Count label */}
          <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200 select-none whitespace-nowrap">
            {unsavedCount} {unsavedCount === 1 ? "unsaved change" : "unsaved changes"}
          </span>

          {/* Discard button */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDiscardDialogOpen(true)}
            disabled={isSaving}
            className="h-8 px-4 rounded-full text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-900 text-xs font-medium cursor-pointer"
          >
            Discard
          </Button>

          {/* Save all button */}
          <Button
            type="button"
            size="sm"
            onClick={handleSaveAll}
            disabled={isSaving}
            className="h-8 px-5 rounded-full bg-[#0f766e] hover:bg-[#0d655e] text-white text-xs font-semibold shadow-xs cursor-pointer gap-1.5"
          >
            {isSaving ? (
              <>
                <span className="size-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              "Save all"
            )}
          </Button>
        </div>
      )}

      {/* Discard Confirmation Dialog matching Image 5 */}
      <Dialog open={discardDialogOpen} onOpenChange={setDiscardDialogOpen}>
        <DialogContent className="sm:max-w-md p-6 rounded-2xl bg-white dark:bg-zinc-950 border border-slate-200/90 dark:border-zinc-800 shadow-2xl">
          <DialogHeader className="space-y-2 text-left">
            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-zinc-100">
              Discard unsaved changes?
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              {unsavedCount} unsaved attendance {unsavedCount === 1 ? "change" : "changes"} will be lost. This cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-6 flex flex-row justify-end items-center gap-3 sm:gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDiscardDialogOpen(false)}
              className="h-9 px-5 rounded-xl border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900 font-medium text-sm"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleDiscardConfirm}
              className="h-9 px-5 rounded-xl bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-medium text-sm shadow-xs"
            >
              Yes, discard
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bottom Preparing / Downloaded Capsule for PDF & Excel */}
      <ExportStatusDock status={exportStatus} />
    </div>
  );
}
