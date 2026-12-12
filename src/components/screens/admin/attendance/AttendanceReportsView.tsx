"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  ClipboardCheck,
  Calendar,
  Building2,
  FileSpreadsheet,
  FileText,
  Download,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { apiFetch, fetchAllStudents } from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";
import { useAcademicYears } from "@/hooks/use-academic-years";
import { useAppStore } from "@/store/use-app-store";
import { ExportStatusDock, type ExportCapsuleStatus } from "./ExportStatusDock";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { getMonthDays } from "./calendar-utils";
import {
  buildMonthlyRegisterPayload,
  exportMonthlyRegisterExcelFile,
  exportMonthlyRegisterPdfFile,
  exportEligibilityExcelFile,
  exportEligibilityPdfFile,
  exportUdiseExcelFile,
  exportRawAttendanceExcelFile,
} from "./templates/export-helpers";
import type { EligibilityReportData } from "./templates/eligibility-report-html";

function parseYmd(val?: string): Date | undefined {
  if (!val) return undefined;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val.slice(0, 10));
  if (!m) return undefined;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return isNaN(d.getTime()) ? undefined : d;
}

type ReportTab = "eligibility" | "monthly" | "udise" | "raw";

interface EligibilityRecord {
  id: string;
  admissionNo: string;
  studentName: string;
  className: string;
  present: number;
  workingDays: number;
  percentage: number;
  status: "ELIGIBLE" | "NOT ELIGIBLE";
}

interface EligibilitySummary {
  totalStudents: number;
  belowThreshold: number;
  averagePercentage: number;
}

interface ClassOption {
  id: string;
  name: string;
  section: string;
}

import {
  getSessionMonthsAndPresets,
  type SessionMonthOption,
  type QuickFillPreset,
} from "./session-months";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function downloadCsv(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  downloadBlob(blob, filename);
}

export function AdminStudentAttendanceReports({
  onBackToAttendance,
}: {
  onBackToAttendance?: () => void;
} = {}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { currentTenantName, currentTenantLogo, currentUser } = useAppStore();
  const { academicYears = [] } = useAcademicYears();

  // Tab Sync with URL (?tab=register / ?tab=udise / ?tab=raw / default eligibility)
  const tabParam = searchParams?.get("tab");
  const activeTab: ReportTab = useMemo(() => {
    if (tabParam === "register" || tabParam === "monthly") return "monthly";
    if (tabParam === "udise") return "udise";
    if (tabParam === "raw") return "raw";
    return "eligibility";
  }, [tabParam]);

  const handleTabChange = (tab: ReportTab) => {
    const params = new URLSearchParams(searchParams ? searchParams.toString() : "");
    if (tab === "eligibility") {
      params.delete("tab");
    } else if (tab === "monthly") {
      params.set("tab", "register");
    } else if (tab === "udise") {
      params.set("tab", "udise");
    } else if (tab === "raw") {
      params.set("tab", "raw");
    }
    const query = params.toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}`);
  };

  // Active academic year from routing / tenant context
  const activeYear = useMemo(() => {
    return (
      academicYears.find((y: any) => y.isCurrent || y.isActive) ||
      academicYears[0] ||
      null
    );
  }, [academicYears]);
  const yearSlug = activeYear?.name || "";

  // Dynamic session months & presets based on active session
  const { sessionMonths, quickFillPresets } = useMemo(() => {
    return getSessionMonthsAndPresets(activeYear, yearSlug, pathname);
  }, [activeYear, yearSlug, pathname]);

  // Determine active default month in this session
  const defaultSessionMonth = useMemo(() => {
    const param = searchParams?.get("month");
    if (param && sessionMonths.some((m) => m.value === param)) {
      return param;
    }
    const now = new Date();
    const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    if (sessionMonths.some((m) => m.value === currentMonthKey)) {
      return currentMonthKey;
    }
    if (sessionMonths.some((m) => m.value === "2026-09")) {
      return "2026-09";
    }
    return sessionMonths[0]?.value || "2026-09";
  }, [searchParams, sessionMonths]);

  // Real Classes loaded from DB
  const [classes, setClasses] = useState<ClassOption[]>([]);

  // 1. Eligibility State
  const [eligibilityClassId, setEligibilityClassId] = useState<string>("all");
  const [threshold, setThreshold] = useState<number>(75);
  const [asOnDate, setAsOnDate] = useState<string>("2026-09-30");
  const [isLoadingEligibility, setIsLoadingEligibility] = useState<boolean>(false);
  const [summary, setSummary] = useState<EligibilitySummary | null>(null);
  const [records, setRecords] = useState<EligibilityRecord[]>([]);
  const [hasRunPreview, setHasRunPreview] = useState<boolean>(false);
  const [isExportingEligibilityExcel, setIsExportingEligibilityExcel] = useState<boolean>(false);
  const [isExportingEligibilityPdf, setIsExportingEligibilityPdf] = useState<boolean>(false);

  // 2. Monthly Register State
  const [registerClassId, setRegisterClassId] = useState<string>("");
  const [registerMonth, setRegisterMonth] = useState<string>(defaultSessionMonth);

  // Keep registerMonth synced if session or months change
  useEffect(() => {
    if (sessionMonths.length === 0) return;
    const exists = sessionMonths.some((m) => m.value === registerMonth);
    if (!exists) {
      setRegisterMonth(defaultSessionMonth);
    }
  }, [sessionMonths, registerMonth, defaultSessionMonth]);
  const [isExportingRegister, setIsExportingRegister] = useState<boolean>(false);
  const [isExportingRegisterPdf, setIsExportingRegisterPdf] = useState<boolean>(false);

  // 3. UDISE+ State
  const [udiseFrom, setUdiseFrom] = useState<string>("2026-09-01");
  const [udiseTo, setUdiseTo] = useState<string>("2026-09-29");
  const [udiseClassId, setUdiseClassId] = useState<string>("all");
  const [isExportingUdise, setIsExportingUdise] = useState<boolean>(false);

  // 4. Raw Export State
  const [rawFrom, setRawFrom] = useState<string>("2026-09-01");
  const [rawTo, setRawTo] = useState<string>("2026-09-29");
  const [rawClassId, setRawClassId] = useState<string>("all");
  const [isExportingRaw, setIsExportingRaw] = useState<boolean>(false);
  const [exportStatus, setExportStatus] = useState<ExportCapsuleStatus | null>(null);
  const exportTimerRef = React.useRef<number>(0);

  const showExportCapsule = useCallback((next: ExportCapsuleStatus, autoClearMs = 0) => {
    window.clearTimeout(exportTimerRef.current);
    setExportStatus(next);
    if (autoClearMs > 0) {
      exportTimerRef.current = window.setTimeout(() => setExportStatus(null), autoClearMs);
    }
  }, []);

  // Load Real Classes
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiFetch("/api/classes?limit=100");
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : data?.classes || data?.items || data?.data || [];
          if (mounted && list.length > 0) {
            setClasses(list);
            setRegisterClassId(list[0]?.id || "");
          }
        }
      } catch (err) {
        console.error("Failed to load classes:", err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Helper: fetch students + attendance records for client-side report computation
  const loadReportData = useCallback(async (classId?: string, month?: string) => {
    const clsFilter = classId && classId !== "all" ? `&classId=${encodeURIComponent(classId)}` : "";
    const monthFilter = month ? `&month=${encodeURIComponent(month)}` : "";
    const [rawStudents, aRes] = await Promise.all([
      fetchAllStudents(classId && classId !== "all" ? { classId } : {}),
      apiFetch(`/api/attendance?limit=5000${clsFilter}${monthFilter}`),
    ]);
    const aJson = aRes.ok ? await aRes.json() : [];
    const rawAttendance: any[] = Array.isArray(aJson)
      ? aJson
      : aJson.records ?? aJson.attendance ?? aJson.data ?? [];
    return { rawStudents, rawAttendance };
  }, []);

  const computeEligibilityData = useCallback(async () => {
    const { rawStudents, rawAttendance } = await loadReportData(eligibilityClassId);
    const classMap = new Map(classes.map((c) => [c.id, `${c.name}${c.section ? ` - ${c.section}` : ""}`]));

    const filteredAtt = rawAttendance.filter((r: any) => !asOnDate || String(r.date).slice(0, 10) <= asOnDate);
    const byStudent = new Map<string, { present: number; working: number }>();
    for (const r of filteredAtt) {
      const sid = r.studentId;
      if (!sid) continue;
      const entry = byStudent.get(sid) || { present: 0, working: 0 };
      entry.working += 1;
      if (r.status === "present" || r.status === "late") {
        entry.present += 1;
      } else if (r.status === "half_day") {
        entry.present += 0.5;
      }
      byStudent.set(sid, entry);
    }

    const computed: EligibilityRecord[] = rawStudents.map((s: any) => {
      const stats = byStudent.get(s.id) || { present: 0, working: 0 };
      const pct = stats.working > 0 ? Math.round((stats.present / stats.working) * 1000) / 10 : 0;
      const clsLabel =
        classMap.get(s.classId) ||
        (s.className ? `${s.className}${s.section ? ` - ${s.section}` : ""}` : "-");
      return {
        id: s.id,
        admissionNo: s.admissionNo || s.rollNumber || "-",
        studentName: s.name || [s.firstName, s.lastName].filter(Boolean).join(" "),
        className: clsLabel,
        present: stats.present,
        workingDays: stats.working,
        percentage: pct,
        status: pct >= threshold ? "ELIGIBLE" : "NOT ELIGIBLE",
      };
    });

    const belowThreshold = computed.filter((r) => r.percentage < threshold).length;
    const avg =
      computed.length > 0
        ? Math.round((computed.reduce((acc, r) => acc + r.percentage, 0) / computed.length) * 10) / 10
        : 0;

    return {
      summary: { totalStudents: computed.length, belowThreshold, averagePercentage: avg },
      records: computed,
    };
  }, [eligibilityClassId, asOnDate, threshold, classes, loadReportData]);

  // Fetch Eligibility on Preview
  const fetchEligibilityReport = useCallback(async () => {
    setIsLoadingEligibility(true);
    setHasRunPreview(true);
    try {
      const data = await computeEligibilityData();
      setSummary(data.summary);
      setRecords(data.records);
    } catch (err: any) {
      toast.error(err.message || "Could not generate report");
      setSummary({ totalStudents: 0, belowThreshold: 0, averagePercentage: 0 });
      setRecords([]);
    } finally {
      setIsLoadingEligibility(false);
    }
  }, [computeEligibilityData]);

  // Helper to compute default class label for filenames
  const getSelectedClassLabel = useCallback(() => {
    if (!eligibilityClassId || eligibilityClassId === "all") {
      return "All_classes";
    }
    const found = classes.find((c) => c.id === eligibilityClassId);
    if (!found) return "All_classes";
    const formatted =
      found.name.toLowerCase().startsWith("class") || found.name.toLowerCase().startsWith("grade")
        ? `${found.name}_${found.section}`
        : `Class_${found.name}_${found.section}`;
    return formatted.replace(/[^a-zA-Z0-9_-]/g, "_");
  }, [eligibilityClassId, classes]);

  const buildEligibilityPayload = useCallback(async (): Promise<EligibilityReportData> => {
    const data = await computeEligibilityData();
    const { rawStudents, rawAttendance } = await loadReportData(eligibilityClassId);
    const filteredAtt = rawAttendance.filter(
      (r: any) => !asOnDate || String(r.date).slice(0, 10) <= asOnDate
    );
    const rollByStudent = new Map<string, string>(
      rawStudents.map((s: any) => [s.id, String(s.rollNumber ?? s.rollNo ?? "-")])
    );
    const countsByStudent = new Map<
      string,
      { leave: number; late: number; halfDay: number; absent: number }
    >();
    for (const r of filteredAtt) {
      if (!r.studentId) continue;
      const cur = countsByStudent.get(r.studentId) || {
        leave: 0,
        late: 0,
        halfDay: 0,
        absent: 0,
      };
      if (r.status === "leave") cur.leave++;
      else if (r.status === "late") cur.late++;
      else if (r.status === "half_day" || r.status === "halfDay") cur.halfDay++;
      else if (r.status === "absent") cur.absent++;
      countsByStudent.set(r.studentId, cur);
    }
    const maxWd = data.records.reduce((m, r) => Math.max(m, r.workingDays), 0);

    return {
      school: { name: currentTenantName || "School", logo: currentTenantLogo || undefined },
      sessionYear: yearSlug || "2026-27",
      className: getSelectedClassLabel().replace(/_/g, " "),
      asOnFormatted: asOnDate,
      threshold,
      workingDays: maxWd,
      summary: data.summary,
      records: data.records.map((r) => {
        const extra = countsByStudent.get(r.id) || {
          leave: 0,
          late: 0,
          halfDay: 0,
          absent: 0,
        };
        return {
          roll: rollByStudent.get(r.id) || "-",
          admissionNo: r.admissionNo,
          studentName: r.studentName,
          className: r.className,
          workingDays: r.workingDays,
          present: r.present,
          absent: extra.absent,
          leave: extra.leave,
          late: extra.late,
          halfDay: extra.halfDay,
          percentage: r.percentage,
          status: r.status,
        };
      }),
      generatedDateFormatted: format(new Date(), "dd MMM yyyy, hh:mm a"),
      generatedBy: currentUser?.name || "Admin",
    };
  }, [
    computeEligibilityData,
    loadReportData,
    eligibilityClassId,
    asOnDate,
    yearSlug,
    getSelectedClassLabel,
    threshold,
    currentTenantName,
    currentTenantLogo,
    currentUser?.name,
  ]);

  // Eligibility Excel (.xlsx) Download via inkwelly template
  const handleDownloadEligibilityExcel = async () => {
    setIsExportingEligibilityExcel(true);
    showExportCapsule({ state: "preparing", label: "Preparing Excel..." });
    try {
      const payload = await buildEligibilityPayload();
      await exportEligibilityExcelFile(
        payload,
        `eligibility_${getSelectedClassLabel()}_${asOnDate}.xlsx`
      );
      showExportCapsule({ state: "done", label: "Excel downloaded" }, 2400);
    } catch (err: any) {
      showExportCapsule({ state: "error", label: err.message || "Failed to download Excel" }, 3500);
    } finally {
      setIsExportingEligibilityExcel(false);
    }
  };

  // Eligibility PDF Download via inkwelly HTML template
  const handleDownloadEligibilityPdf = async () => {
    setIsExportingEligibilityPdf(true);
    showExportCapsule({ state: "preparing", label: "Preparing PDF..." });
    try {
      const payload = await buildEligibilityPayload();
      await exportEligibilityPdfFile(
        payload,
        `eligibility_${getSelectedClassLabel()}_${asOnDate}.pdf`
      );
      showExportCapsule({ state: "done", label: "PDF downloaded" }, 2400);
    } catch (err: any) {
      showExportCapsule({ state: "error", label: err.message || "Failed to generate PDF" }, 3500);
    } finally {
      setIsExportingEligibilityPdf(false);
    }
  };

  const buildRegisterPayloadForReport = useCallback(async () => {
    const selectedCls = classes.find((c) => c.id === registerClassId);
    const classLabel = selectedCls
      ? `${selectedCls.name}_${selectedCls.section}`.replace(/[^a-zA-Z0-9_-]/g, "_")
      : "Class";
    const { rawStudents, rawAttendance } = await loadReportData(registerClassId, registerMonth);
    const days = getMonthDays(registerMonth);
    const attMap = new Map<string, string>();
    for (const r of rawAttendance) {
      attMap.set(`${r.studentId}_${String(r.date).slice(0, 10)}`, r.status);
    }
    const students = rawStudents.map((s: any) => ({
      id: s.id,
      rollNumber: s.rollNumber ?? s.rollNo ?? "-",
      admissionNo: s.admissionNo ?? "-",
      name: s.name || [s.firstName, s.lastName].filter(Boolean).join(" "),
    }));
    const payload = buildMonthlyRegisterPayload({
      schoolName: currentTenantName || "School",
      schoolLogo: currentTenantLogo || null,
      sessionYear: yearSlug || "2026-27",
      className: selectedCls?.name || "Class",
      section: selectedCls?.section || "",
      currentYearMonth: registerMonth,
      days,
      students,
      attendanceMap: attMap,
      generatedBy: currentUser?.name || "Admin",
    });
    return { payload, classLabel };
  }, [
    classes,
    registerClassId,
    registerMonth,
    loadReportData,
    yearSlug,
    currentTenantName,
    currentTenantLogo,
    currentUser?.name,
  ]);

  // Monthly Register Excel (.xlsx) Download via inkwelly template
  const handleDownloadRegisterExcel = async () => {
    if (!registerClassId) {
      showExportCapsule({ state: "error", label: "Please select a class for the register" }, 3000);
      return;
    }
    setIsExportingRegister(true);
    showExportCapsule({ state: "preparing", label: "Preparing Excel..." });
    try {
      const { payload, classLabel } = await buildRegisterPayloadForReport();
      await exportMonthlyRegisterExcelFile(
        payload,
        `monthly_register_${classLabel}_${registerMonth}.xlsx`
      );
      showExportCapsule({ state: "done", label: "Excel downloaded" }, 2400);
    } catch (err: any) {
      showExportCapsule({ state: "error", label: err.message || "Failed to download Excel" }, 3500);
    } finally {
      setIsExportingRegister(false);
    }
  };

  // Monthly Register PDF Download via inkwelly HTML template
  const handleDownloadRegisterPdf = async () => {
    if (!registerClassId) {
      showExportCapsule({ state: "error", label: "Please select a class for the register" }, 3000);
      return;
    }
    setIsExportingRegisterPdf(true);
    showExportCapsule({ state: "preparing", label: "Preparing PDF..." });
    try {
      const { payload, classLabel } = await buildRegisterPayloadForReport();
      await exportMonthlyRegisterPdfFile(
        payload,
        `monthly_register_${classLabel}_${registerMonth}.pdf`
      );
      showExportCapsule({ state: "done", label: "PDF downloaded" }, 2400);
    } catch (err: any) {
      showExportCapsule({ state: "error", label: err.message || "Failed to generate PDF" }, 3500);
    } finally {
      setIsExportingRegisterPdf(false);
    }
  };

  // UDISE+ CSV Download
  const handleDownloadUdiseExcel = async () => {
    setIsExportingUdise(true);
    try {
      const { rawStudents, rawAttendance } = await loadReportData(udiseClassId);
      const classMap = new Map(classes.map((c) => [c.id, `${c.name}${c.section ? ` - ${c.section}` : ""}`]));
      const rangeAtt = rawAttendance.filter((r: any) => {
        const d = String(r.date).slice(0, 10);
        return (!udiseFrom || d >= udiseFrom) && (!udiseTo || d <= udiseTo);
      });

      const byStudent = new Map<string, { present: number; total: number }>();
      for (const r of rangeAtt) {
        const entry = byStudent.get(r.studentId) || { present: 0, total: 0 };
        entry.total++;
        if (r.status === "present" || r.status === "late") entry.present++;
        else if (r.status === "half_day") entry.present += 0.5;
        byStudent.set(r.studentId, entry);
      }

      if (rawStudents.length === 0) {
        toast.error("No records found for the selected date range");
        return;
      }

      let boys = 0;
      let girls = 0;
      for (const s of rawStudents) {
        if (String(s.gender || "").toLowerCase().startsWith("m")) boys++;
        else if (String(s.gender || "").toLowerCase().startsWith("f")) girls++;
      }

      const rows = rawStudents.map((s: any) => {
        const st = byStudent.get(s.id) || { present: 0, total: 0 };
        const pct = st.total > 0 ? Math.round((st.present / st.total) * 1000) / 10 : 0;
        const cls = classMap.get(s.classId) || s.className || "-";
        return [
          s.admissionNo || "-",
          s.name || [s.firstName, s.lastName].filter(Boolean).join(" "),
          cls,
          s.gender || "-",
          s.religion || "-",
          s.category || s.casteCategory || "-",
          s.isRte ? "Yes" : "No",
          st.total,
          st.present,
          `${pct}%`,
        ];
      });

      await exportUdiseExcelFile({
        schoolName: currentTenantName || "School",
        from: udiseFrom,
        to: udiseTo,
        boys,
        girls,
        rows,
        filename: `UDISE-Attendance-Export-${udiseFrom}-to-${udiseTo}.xlsx`,
      });
      showExportCapsule({ state: "done", label: "UDISE+ Excel downloaded" }, 2400);
    } catch (err: any) {
      showExportCapsule({ state: "error", label: err.message || "Failed to export UDISE+" }, 3500);
    } finally {
      setIsExportingUdise(false);
    }
  };

  // Raw Attendance CSV Download
  const handleDownloadRawExcel = async () => {
    setIsExportingRaw(true);
    try {
      const { rawStudents, rawAttendance } = await loadReportData(rawClassId);
      const studentMap = new Map(rawStudents.map((s: any) => [s.id, s]));
      const classMap = new Map(classes.map((c) => [c.id, `${c.name}${c.section ? ` - ${c.section}` : ""}`]));

      const filtered = rawAttendance.filter((r: any) => {
        const d = String(r.date).slice(0, 10);
        return (!rawFrom || d >= rawFrom) && (!rawTo || d <= rawTo);
      });

      if (filtered.length === 0) {
        toast.error("No attendance records found for this date range");
        return;
      }

      const rows = filtered.map((r: any) => {
        const st = studentMap.get(r.studentId);
        const cls = classMap.get(r.classId || st?.classId) || "-";
        return [
          String(r.date).slice(0, 10),
          st?.admissionNo || "-",
          st?.rollNumber || st?.rollNo || "-",
          st?.name || [st?.firstName, st?.lastName].filter(Boolean).join(" ") || "-",
          cls,
          r.status || "-",
          r.remarks || "",
        ];
      });

      await exportRawAttendanceExcelFile({
        schoolName: currentTenantName || "School",
        from: rawFrom,
        to: rawTo,
        rows,
        filename: `Raw-Attendance-Export-${rawFrom}-to-${rawTo}.xlsx`,
      });
      showExportCapsule({ state: "done", label: "Raw Excel downloaded" }, 2400);
    } catch (err: any) {
      showExportCapsule({ state: "error", label: err.message || "Failed to export raw records" }, 3500);
    } finally {
      setIsExportingRaw(false);
    }
  };

  return (
    <div className="space-y-6">
      {onBackToAttendance && (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToAttendance}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80 transition hover:bg-emerald-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Attendance
          </button>
        </div>
      )}
      {/* Page Header */}
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-slate-900 dark:text-zinc-50">
          Attendance reports & exports
        </h1>
        <p className="mt-1 text-[13px] text-slate-500 dark:text-zinc-400">
          Generate the 75% board-eligibility report, the monthly attendance register, the UDISE+ workbook, and raw attendance exports.
        </p>
      </div>

      {/* Main Container Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200/90 dark:divide-zinc-800">
          {/* Left Navigation: REPORTS */}
          <div className="md:col-span-3 p-5 lg:p-6 space-y-1 bg-white dark:bg-zinc-900">
            <h2 className="px-3 text-[11px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-3">
              REPORTS
            </h2>

            {/* Tab 1: Eligibility */}
            <button
              type="button"
              onClick={() => handleTabChange("eligibility")}
              className={cn(
                "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all text-left cursor-pointer",
                activeTab === "eligibility"
                  ? "bg-[#D4F7E7] dark:bg-emerald-950/50 text-[#006644] dark:text-emerald-300 font-semibold"
                  : "text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800/60 font-medium"
              )}
            >
              <div
                className={cn(
                  "size-7 rounded-lg flex items-center justify-center shrink-0",
                  activeTab === "eligibility"
                    ? "bg-[#00875A] text-white"
                    : "border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-400 dark:text-zinc-500"
                )}
              >
                <ClipboardCheck className="size-4" />
              </div>
              <span>Eligibility</span>
            </button>

            {/* Tab 2: Monthly register */}
            <button
              type="button"
              onClick={() => handleTabChange("monthly")}
              className={cn(
                "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all text-left cursor-pointer",
                activeTab === "monthly"
                  ? "bg-[#D4F7E7] dark:bg-emerald-950/50 text-[#006644] dark:text-emerald-300 font-semibold"
                  : "text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800/60 font-medium"
              )}
            >
              <div
                className={cn(
                  "size-7 rounded-lg flex items-center justify-center shrink-0",
                  activeTab === "monthly"
                    ? "bg-[#00875A] text-white"
                    : "border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-400 dark:text-zinc-500"
                )}
              >
                <Calendar className="size-4" />
              </div>
              <span>Monthly register</span>
            </button>

            {/* Tab 3: UDISE+ */}
            <button
              type="button"
              onClick={() => handleTabChange("udise")}
              className={cn(
                "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all text-left cursor-pointer",
                activeTab === "udise"
                  ? "bg-[#D4F7E7] dark:bg-emerald-950/50 text-[#006644] dark:text-emerald-300 font-semibold"
                  : "text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800/60 font-medium"
              )}
            >
              <div
                className={cn(
                  "size-7 rounded-lg flex items-center justify-center shrink-0",
                  activeTab === "udise"
                    ? "bg-[#00875A] text-white"
                    : "border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-400 dark:text-zinc-500"
                )}
              >
                <Building2 className="size-4" />
              </div>
              <span>UDISE+</span>
            </button>

            {/* Tab 4: Raw export */}
            <button
              type="button"
              onClick={() => handleTabChange("raw")}
              className={cn(
                "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all text-left cursor-pointer",
                activeTab === "raw"
                  ? "bg-[#D4F7E7] dark:bg-emerald-950/50 text-[#006644] dark:text-emerald-300 font-semibold"
                  : "text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800/60 font-medium"
              )}
            >
              <div
                className={cn(
                  "size-7 rounded-lg flex items-center justify-center shrink-0",
                  activeTab === "raw"
                    ? "bg-[#00875A] text-white"
                    : "border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-400 dark:text-zinc-500"
                )}
              >
                <FileSpreadsheet className="size-4" />
              </div>
              <span>Raw export</span>
            </button>
          </div>

          {/* Right Content Area */}
          <div className="md:col-span-9 p-6 lg:p-8 bg-white dark:bg-zinc-900">
            {/* ──────────────────────────────────────────────────────────── */}
            {/* TAB 1: 75% Board-Eligibility Report */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeTab === "eligibility" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[17px] font-semibold text-slate-900 dark:text-zinc-50">
                    75% Board-Eligibility Report
                  </h3>
                  <p className="mt-1 text-[13px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                    Identify students below the board minimum (75% by default). Counts late as present and half-day as 0.5 each side; approved leaves count as absent.
                  </p>
                </div>

                <div className="space-y-4 max-w-3xl">
                  {/* Field: Class */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                    <div>
                      <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block">
                        Class
                      </label>
                      <span className="text-[12px] text-slate-500 dark:text-zinc-400 block">
                        Leave empty to compute across all classes.
                      </span>
                    </div>
                    <div className="w-full sm:w-[260px]">
                      <Select value={eligibilityClassId} onValueChange={setEligibilityClassId}>
                        <SelectTrigger className="w-full h-9 rounded-lg">
                          <SelectValue placeholder="All classes" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All classes</SelectItem>
                          {classes.map((cls) => (
                            <SelectItem key={cls.id} value={cls.id}>
                              {cls.name} - {cls.section}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Field: Threshold % */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                    <div>
                      <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block">
                        Threshold %
                      </label>
                      <span className="text-[12px] text-slate-500 dark:text-zinc-400 block">
                        Board minimum. Most CBSE / ICSE boards use 75%.
                      </span>
                    </div>
                    <div className="w-full sm:w-[110px]">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={threshold}
                        onChange={(e) => setThreshold(Number(e.target.value))}
                        className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[13px] text-slate-800 dark:text-zinc-100 text-center font-medium shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#00875A]/20 focus:border-[#00875A]"
                      />
                    </div>
                  </div>

                  {/* Field: As on */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                    <div>
                      <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block">
                        As on
                      </label>
                      <span className="text-[12px] text-slate-500 dark:text-zinc-400 block">
                        Computed from session-start to this date.
                      </span>
                    </div>
                    <div className="w-full sm:w-[220px]">
                      <DatePicker
                        date={parseYmd(asOnDate)}
                        onChange={(d) => d && setAsOnDate(format(d, "yyyy-MM-dd"))}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={fetchEligibilityReport}
                    disabled={isLoadingEligibility}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700/60 text-slate-700 dark:text-zinc-200 text-[13px] font-medium shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isLoadingEligibility ? (
                      <Loader2 className="size-4 animate-spin text-slate-500" />
                    ) : (
                      <FileText className="size-4 text-slate-500 dark:text-zinc-400" />
                    )}
                    <span>Preview</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadEligibilityExcel}
                    disabled={isExportingEligibilityExcel}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#00875A] hover:bg-[#00704A] text-white text-[13px] font-medium shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isExportingEligibilityExcel ? (
                      <Loader2 className="size-4 animate-spin text-white" />
                    ) : (
                      <FileSpreadsheet className="size-4 text-white" />
                    )}
                    <span>Download Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadEligibilityPdf}
                    disabled={isExportingEligibilityPdf}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700/60 text-slate-700 dark:text-zinc-200 text-[13px] font-medium shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isExportingEligibilityPdf ? (
                      <Loader2 className="size-4 animate-spin text-slate-500" />
                    ) : (
                      <Download className="size-4 text-slate-500 dark:text-zinc-400" />
                    )}
                    <span>Download PDF</span>
                  </button>
                </div>

                {/* Preview Table & Summary: ONLY rendered when user clicks Preview */}
                {hasRunPreview && (
                  <div className="mt-4 rounded-lg border border-slate-200 dark:border-zinc-700/80 overflow-hidden shadow-2xs">
                    {/* Header bar */}
                    {summary && (
                      <div className="px-3 py-2 text-[12px] bg-[#F1F5F9] dark:bg-zinc-800 text-[#475569] dark:text-zinc-400 font-medium">
                        <span>{summary.totalStudents} students</span>
                        <span className="mx-1.5 text-slate-400">·</span>
                        <span className="text-[#DC2626] font-semibold">
                          {summary.belowThreshold} below threshold
                        </span>
                        <span className="mx-1.5 text-slate-400">·</span>
                        <span>Average {summary.averagePercentage}%</span>
                      </div>
                    )}

                    <div className="max-h-[440px] overflow-y-auto">
                      <table className="w-full text-left border-collapse text-[13px]">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 sticky top-0 z-10">
                            <th className="text-left px-3 py-2 font-semibold text-slate-900 dark:text-zinc-100 text-[12.5px] w-12">
                              #
                            </th>
                            <th className="text-left px-3 py-2 font-semibold text-slate-900 dark:text-zinc-100 text-[12.5px] whitespace-nowrap">
                              Adm. No.
                            </th>
                            <th className="text-left px-3 py-2 font-semibold text-slate-900 dark:text-zinc-100 text-[12.5px]">
                              Student
                            </th>
                            <th className="text-left px-3 py-2 font-semibold text-slate-900 dark:text-zinc-100 text-[12.5px] whitespace-nowrap">
                              Class
                            </th>
                            <th className="text-left px-3 py-2 font-semibold text-slate-900 dark:text-zinc-100 text-[12.5px] whitespace-nowrap">
                              Present
                            </th>
                            <th className="text-left px-3 py-2 font-semibold text-slate-900 dark:text-zinc-100 text-[12.5px] whitespace-nowrap">
                              Working days
                            </th>
                            <th className="text-left px-3 py-2 font-semibold text-slate-900 dark:text-zinc-100 text-[12.5px] whitespace-nowrap">
                              %
                            </th>
                            <th className="text-left px-3 py-2 font-semibold text-slate-900 dark:text-zinc-100 text-[12.5px] whitespace-nowrap">
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {isLoadingEligibility ? (
                            <tr>
                              <td colSpan={8} className="py-12 text-center text-slate-400">
                                <Loader2 className="size-6 animate-spin mx-auto mb-2 text-[#00875A]" />
                                Loading real database attendance...
                              </td>
                            </tr>
                          ) : records.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-12 text-center text-slate-400">
                                No records found for the selected criteria.
                              </td>
                            </tr>
                          ) : (
                            records.map((r, idx) => {
                              const isBelow = r.status === "NOT ELIGIBLE";

                              return (
                                <tr
                                  key={r.id || idx}
                                  className={cn(
                                    "transition-colors",
                                    isBelow
                                      ? "bg-[#FEEAEA] dark:bg-red-950/40 hover:bg-[#FCD8D8] dark:hover:bg-red-950/60 text-slate-900 dark:text-zinc-100 border-b border-[#FCD8D8]/50 dark:border-red-950/50"
                                      : "bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800/50 text-slate-900 dark:text-zinc-100 border-b border-slate-100 dark:border-zinc-800/80"
                                  )}
                                >
                                  {/* # */}
                                  <td className="text-left px-3 py-2 text-slate-800 dark:text-zinc-300 text-[12.5px]">
                                    {idx + 1}
                                  </td>

                                  {/* Adm. No. */}
                                  <td className="text-left px-3 py-2 font-mono text-[12.5px] text-slate-800 dark:text-zinc-200 whitespace-nowrap">
                                    {r.admissionNo}
                                  </td>

                                  {/* Student */}
                                  <td className="text-left px-3 py-2 font-normal text-slate-900 dark:text-zinc-100 text-[12.5px] whitespace-nowrap">
                                    {r.studentName}
                                  </td>

                                  {/* Class */}
                                  <td className="text-left px-3 py-2 whitespace-nowrap text-slate-800 dark:text-zinc-300 text-[12.5px]">
                                    {r.className}
                                  </td>

                                  {/* Present */}
                                  <td className="text-left px-3 py-2 text-slate-800 dark:text-zinc-300 text-[12.5px] whitespace-nowrap">
                                    {r.present}
                                  </td>

                                  {/* Working days */}
                                  <td className="text-left px-3 py-2 text-slate-800 dark:text-zinc-300 text-[12.5px] whitespace-nowrap">
                                    {r.workingDays}
                                  </td>

                                  {/* % */}
                                  <td
                                    className={cn(
                                      "text-left px-3 py-2 font-bold whitespace-nowrap text-[12.5px]",
                                      isBelow
                                        ? "text-[#DC2626] dark:text-red-400"
                                        : "text-[#00875A] dark:text-emerald-400"
                                    )}
                                  >
                                    {r.percentage.toFixed(1)}%
                                  </td>

                                  {/* Status */}
                                  <td className="text-left px-3 py-2 whitespace-nowrap">
                                    <span
                                      className={cn(
                                        "text-[11.5px] font-bold tracking-wide uppercase",
                                        isBelow
                                          ? "text-[#DC2626] dark:text-red-400"
                                          : "text-[#00875A] dark:text-emerald-400"
                                      )}
                                    >
                                      {r.status}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* TAB 2: Monthly Attendance Register */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeTab === "monthly" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[17px] font-semibold text-slate-900 dark:text-zinc-50">
                    Monthly Attendance Register
                  </h3>
                  <p className="mt-1 text-[13px] text-slate-500 dark:text-zinc-400">
                    Indian-standard matrix register: rows = students, columns = days 1-31, signed by class teacher and principal.
                  </p>
                </div>

                <div className="space-y-4 max-w-3xl">
                  {/* Field: Class */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                    <div>
                      <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block">
                        Class
                      </label>
                      <span className="text-[12px] text-slate-500 dark:text-zinc-400 block">
                        One class per register.
                      </span>
                    </div>
                    <div className="w-full sm:w-[260px]">
                      <Select value={registerClassId} onValueChange={setRegisterClassId}>
                        <SelectTrigger className="w-full h-9 rounded-lg">
                          <SelectValue placeholder="Select class" />
                        </SelectTrigger>
                        <SelectContent>
                          {classes.map((cls) => (
                            <SelectItem key={cls.id} value={cls.id}>
                              {cls.name} - {cls.section}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Field: Month */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                    <div>
                      <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block">
                        Month
                      </label>
                    </div>
                    <div className="w-full sm:w-[260px]">
                      <Select value={registerMonth} onValueChange={setRegisterMonth}>
                        <SelectTrigger className="w-full h-9 rounded-lg">
                          <SelectValue placeholder="Select month" />
                        </SelectTrigger>
                        <SelectContent>
                          {sessionMonths.map((m) => (
                            <SelectItem key={m.value} value={m.value}>
                              {m.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={handleDownloadRegisterExcel}
                    disabled={isExportingRegister}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#00875A] hover:bg-[#00704A] text-white text-[13px] font-medium shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isExportingRegister ? (
                      <Loader2 className="size-4 animate-spin text-white" />
                    ) : (
                      <FileSpreadsheet className="size-4 text-white" />
                    )}
                    <span>Download Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadRegisterPdf}
                    disabled={isExportingRegisterPdf}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700/60 text-slate-700 dark:text-zinc-200 text-[13px] font-medium shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isExportingRegisterPdf ? (
                      <Loader2 className="size-4 animate-spin text-slate-500" />
                    ) : (
                      <Download className="size-4 text-slate-500 dark:text-zinc-400" />
                    )}
                    <span>Download PDF</span>
                  </button>
                </div>

                {/* Legend footnote */}
                <div className="pt-3 text-[12px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                  Legend: P=Present · A=Absent · L=Late · H=Half-Day · LV=Leave · HO=Holiday · WO=Week-Off · — = Unmarked
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* TAB 3: UDISE+ Attendance Export */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeTab === "udise" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[17px] font-semibold text-slate-900 dark:text-zinc-50">
                    UDISE+ Attendance Export
                  </h3>
                  <p className="mt-1 text-[13px] text-slate-500 dark:text-zinc-400">
                    Three-sheet workbook (cover, student attendance with demographics, class summary) in UDISE+ submission format.
                  </p>
                </div>

                <div className="space-y-4 max-w-3xl">
                  {/* Field: Quick fill */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pt-2">
                    <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block sm:pt-1">
                      Quick fill
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-[500px]">
                      {quickFillPresets.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setUdiseFrom(preset.from);
                            setUdiseTo(preset.to);
                          }}
                          className="px-2.5 py-1 text-[12px] font-medium rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-700 shadow-2xs transition-colors cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Field: From */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                    <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block">
                      From
                    </label>
                    <div className="w-full sm:w-[260px]">
                      <DatePicker
                        date={parseYmd(udiseFrom)}
                        onChange={(d) => d && setUdiseFrom(format(d, "yyyy-MM-dd"))}
                        className="w-full"
                      />
                    </div>
                  </div>

                  {/* Field: To */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                    <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block">
                      To
                    </label>
                    <div className="w-full sm:w-[260px]">
                      <DatePicker
                        date={parseYmd(udiseTo)}
                        onChange={(d) => d && setUdiseTo(format(d, "yyyy-MM-dd"))}
                        className="w-full"
                      />
                    </div>
                  </div>

                  {/* Field: Class (optional) */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                    <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block">
                      Class (optional)
                    </label>
                    <div className="w-full sm:w-[260px]">
                      <Select value={udiseClassId} onValueChange={setUdiseClassId}>
                        <SelectTrigger className="w-full h-9 rounded-lg">
                          <SelectValue placeholder="All classes" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All classes</SelectItem>
                          {classes.map((cls) => (
                            <SelectItem key={cls.id} value={cls.id}>
                              {cls.name} - {cls.section}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={handleDownloadUdiseExcel}
                    disabled={isExportingUdise}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#00875A] hover:bg-[#00704A] text-white text-[13px] font-medium shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isExportingUdise ? (
                      <Loader2 className="size-4 animate-spin text-white" />
                    ) : (
                      <FileSpreadsheet className="size-4 text-white" />
                    )}
                    <span>Download UDISE+ Excel</span>
                  </button>
                </div>

                {/* Demographic footnote */}
                <div className="pt-2 text-[12px] text-slate-500 dark:text-zinc-400">
                  Demographic columns (religion, caste category, BPL, CWSN, RTE) are populated from student profiles.
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* TAB 4: Raw Attendance Export */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeTab === "raw" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[17px] font-semibold text-slate-900 dark:text-zinc-50">
                    Raw Attendance Export
                  </h3>
                  <p className="mt-1 text-[13px] text-slate-500 dark:text-zinc-400">
                    Plain row-per-record Excel export of all attendance for a date range. Useful for migrations or external analysis.
                  </p>
                </div>

                <div className="space-y-4 max-w-3xl">
                  {/* Field: Quick fill */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pt-2">
                    <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block sm:pt-1">
                      Quick fill
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-[500px]">
                      {quickFillPresets.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setRawFrom(preset.from);
                            setRawTo(preset.to);
                          }}
                          className="px-2.5 py-1 text-[12px] font-medium rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-700 shadow-2xs transition-colors cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Field: From */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                    <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block">
                      From
                    </label>
                    <div className="w-full sm:w-[260px]">
                      <DatePicker
                        date={parseYmd(rawFrom)}
                        onChange={(d) => d && setRawFrom(format(d, "yyyy-MM-dd"))}
                        className="w-full"
                      />
                    </div>
                  </div>

                  {/* Field: To */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                    <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block">
                      To
                    </label>
                    <div className="w-full sm:w-[260px]">
                      <DatePicker
                        date={parseYmd(rawTo)}
                        onChange={(d) => d && setRawTo(format(d, "yyyy-MM-dd"))}
                        className="w-full"
                      />
                    </div>
                  </div>

                  {/* Field: Class (optional) */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                    <label className="text-[13.5px] font-medium text-slate-900 dark:text-zinc-100 block">
                      Class (optional)
                    </label>
                    <div className="w-full sm:w-[260px]">
                      <Select value={rawClassId} onValueChange={setRawClassId}>
                        <SelectTrigger className="w-full h-9 rounded-lg">
                          <SelectValue placeholder="All classes" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All classes</SelectItem>
                          {classes.map((cls) => (
                            <SelectItem key={cls.id} value={cls.id}>
                              {cls.name} - {cls.section}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={handleDownloadRawExcel}
                    disabled={isExportingRaw}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#00875A] hover:bg-[#00704A] text-white text-[13px] font-medium shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isExportingRaw ? (
                      <Loader2 className="size-4 animate-spin text-white" />
                    ) : (
                      <FileSpreadsheet className="size-4 text-white" />
                    )}
                    <span>Download Excel</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Preparing / Downloaded Capsule for PDF & Excel */}
      <ExportStatusDock status={exportStatus} />
    </div>
  );
}

export default AdminStudentAttendanceReports;
