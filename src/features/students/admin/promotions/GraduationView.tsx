"use client";

import { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { GraduationCap, History, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { useAcademicYears } from "@/features/academics/hooks/use-academic-years";
import { GraduatedTab } from "./GraduatedTab";
import { GraduationsTable } from "./GraduationsTable";
import { Pagination } from "@/components/shared/pagination";
import type { ClassOption, StudentOption, PromotionRecord } from "./types";

export function GraduationView() {
  const queryClient = useQueryClient();
  const { academicYears } = useAcademicYears();

  const academicYearOptions = useMemo(() => {
    const names = academicYears.map((ay: any) => ay.name).filter(Boolean);
    if (names.length > 0) return names;
    const y = new Date().getFullYear();
    return [`${y}-${y + 1}`];
  }, [academicYears]);

  const currentYear = useMemo(() => {
    return academicYears.find((ay: any) => ay.isCurrent)?.name || academicYearOptions[0] || "";
  }, [academicYears, academicYearOptions]);

  const [gradClassId, setGradClassId] = useState("");
  const [gradAcademicYear, setGradAcademicYear] = useState(currentYear);
  const [gradRemarks, setGradRemarks] = useState("");
  const [gradSelectedIds, setGradSelectedIds] = useState<Set<string>>(new Set());
  const [gradSubmitting, setGradSubmitting] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data: classesData } = useQuery({
    queryKey: ["classes"],
    queryFn: async () => {
      const res = await apiFetch("/api/classes");
      if (!res.ok) throw new Error("Failed to load classes");
      return res.json();
    },
  });

  const classes: ClassOption[] = useMemo(() => {
    const raw = classesData?.items || classesData?.classes || classesData || [];
    return Array.isArray(raw) ? raw : [];
  }, [classesData]);

  const { data: studentsData } = useQuery({
    queryKey: ["graduation-students", gradClassId],
    queryFn: async () => {
      const res = await apiFetch(
        `/api/students?classId=${encodeURIComponent(gradClassId)}&status=active&limit=100`
      );
      if (!res.ok) throw new Error("Failed to load students");
      return res.json();
    },
    enabled: Boolean(gradClassId),
  });

  const gradPreview: StudentOption[] = useMemo(() => {
    const raw = studentsData?.items || studentsData?.students || [];
    return Array.isArray(raw)
      ? raw.map((s: any) => ({
          id: s.id,
          name: s.name,
          rollNumber: s.rollNumber || "",
          email: s.email || "",
          className: s.className || "",
          classId: s.classId || gradClassId,
          status: s.status,
        }))
      : [];
  }, [studentsData]);

  const { data: graduationsData } = useQuery({
    queryKey: ["graduations", page, pageSize],
    queryFn: async () => {
      const res = await apiFetch(`/api/promotions/graduations?page=${page}&limit=${pageSize}`);
      if (!res.ok) throw new Error("Failed to load graduations");
      return res.json();
    },
    enabled: showHistory,
  });

  const graduations: PromotionRecord[] = useMemo(() => {
    return Array.isArray(graduationsData?.items) ? graduationsData.items : [];
  }, [graduationsData]);
  const totalGraduations = Number(graduationsData?.total ?? graduations.length);
  const totalPages = Math.max(1, Number(graduationsData?.totalPages ?? 1));

  const handleGradClassChange = (classId: string) => {
    setGradClassId(classId);
    setGradSelectedIds(new Set());
  };

  const toggleGradStudent = (id: string) => {
    setGradSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleGraduate = async () => {
    if (!gradClassId || gradSelectedIds.size === 0) return;
    setGradSubmitting(true);
    try {
      const res = await apiFetch("/api/promotions/graduations", {
        method: "POST",
        body: JSON.stringify({
          fromClassId: gradClassId,
          academicYear: gradAcademicYear || currentYear,
          remarks: gradRemarks.trim() || undefined,
          studentIds: Array.from(gradSelectedIds),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Failed to graduate students");
      }
      toast.success(`Graduated ${data.graduated ?? gradSelectedIds.size} student(s)`);
      setGradSelectedIds(new Set());
      setGradRemarks("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["graduations"] }),
        queryClient.invalidateQueries({ queryKey: ["graduation-students", gradClassId] }),
        queryClient.invalidateQueries({ queryKey: ["students"] }),
        queryClient.invalidateQueries({ queryKey: ["classes"] }),
      ]);
    } catch (err: any) {
      toast.error(err?.message || "Failed to graduate students");
    } finally {
      setGradSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Pill + History Toggle */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
          <span className="grid size-4 place-items-center text-brand dark:text-blue-400 shrink-0">
            {showHistory ? <History className="size-3.5" /> : <GraduationCap className="size-3.5" />}
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
            {showHistory ? "Graduation History" : "Graduation"}
          </h1>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowHistory((v) => !v)}
          className="h-9 rounded-full px-3.5 text-xs sm:text-sm font-semibold border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 gap-1.5 shadow-2xs shrink-0 cursor-pointer"
        >
          {showHistory ? (
            <>
              <ArrowLeft className="size-3.5 text-brand dark:text-blue-400" />
              <span>Back</span>
            </>
          ) : (
            <>
              <History className="size-3.5 text-brand dark:text-blue-400" />
              <span>History</span>
              {totalGraduations > 0 && (
                <span className="ml-0.5 inline-flex items-center justify-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums">
                  {totalGraduations}
                </span>
              )}
            </>
          )}
        </Button>
      </div>

      {showHistory ? (
        <>
          <GraduationsTable graduations={graduations} totalCount={totalGraduations} />

          {totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={totalGraduations}
              itemsPerPage={pageSize}
              onPageChange={setPage}
              onLimitChange={(limit) => {
                setPageSize(limit);
                setPage(1);
              }}
            />
          )}
        </>
      ) : (
        <GraduatedTab
          classes={classes}
          gradClassId={gradClassId}
          handleGradClassChange={handleGradClassChange}
          gradAcademicYear={gradAcademicYear || currentYear}
          setGradAcademicYear={setGradAcademicYear}
          gradRemarks={gradRemarks}
          setGradRemarks={setGradRemarks}
          gradPreview={gradPreview}
          gradSelectedIds={gradSelectedIds}
          setGradSelectedIds={setGradSelectedIds}
          toggleGradStudent={toggleGradStudent}
          handleGraduate={handleGraduate}
          gradSubmitting={gradSubmitting}
          graduations={graduations}
          totalGraduations={totalGraduations}
          academicYearOptions={academicYearOptions}
          hideHistory
        />
      )}
    </div>
  );
}
