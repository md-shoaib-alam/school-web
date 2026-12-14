"use client";

import { useCallback, useEffect, useMemo, useState, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { ClassSelect } from "@/components/ui/class-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeftRight, Eye, MoveRight, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { queryKeys } from "@/lib/graphql/keys";
import { useAppStore } from "@/store/use-app-store";
import { useStudents } from "@/lib/graphql/hooks/academic.hooks";
import { useModulePermissions } from "@/hooks/use-permissions";

import { BulkPromotionView } from "./promotions/BulkPromotionView";
import { GraduationView } from "./promotions/GraduationView";
import { Pagination } from "./students/Pagination";
import { StudentSkeleton } from "./students/StudentSkeleton";
import { ClassChangeTable, type RosterStudent } from "./promotions/ClassChangeTable";
import { ChangeClassDialog } from "./promotions/ChangeClassDialog";
import {
  buildChangeClassRequests,
  type ChangeClassForm,
  type ChangeClassTarget,
} from "./promotions/class-change.request";

const DEFAULT_PAGE_SIZE = 15;

const toTarget = (student: RosterStudent): ChangeClassTarget => ({
  id: student.id,
  name: student.name,
  classId: student.classId,
  className: student.className || "Unassigned",
  rollNumber: student.rollNumber,
});

function AdminClassChangeContent() {
  const currentTenantId = useAppStore((s) => s.currentTenantId);
  const { canEdit } = useModulePermissions("students");
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("active");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_PAGE_SIZE);

  useEffect(() => {
    const classId = new URLSearchParams(window.location.search).get("classId");
    if (classId) setClassFilter(classId);
  }, []);

  const [selected, setSelected] = useState<Map<string, ChangeClassTarget>>(new Map());
  const [dialogTargets, setDialogTargets] = useState<ChangeClassTarget[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { data: studentData, isLoading } = useStudents(
    currentTenantId || undefined,
    classFilter === "all" ? undefined : classFilter,
    search || undefined,
    statusFilter,
    genderFilter,
    currentPage,
    itemsPerPage,
  );

  const students = useMemo(
    () => (studentData?.students ?? []) as RosterStudent[],
    [studentData],
  );
  const totalItems = studentData?.total ?? 0;
  const totalPages = studentData?.totalPages ?? 1;

  const resetPage = () => setCurrentPage(1);

  const toggleStudent = useCallback((student: RosterStudent) => {
    setSelected((current) => {
      const next = new Map(current);
      if (next.has(student.id)) next.delete(student.id);
      else next.set(student.id, toTarget(student));
      return next;
    });
  }, []);

  const toggleAllOnPage = useCallback(
    (checked: boolean) => {
      setSelected((current) => {
        const next = new Map(current);
        for (const student of students) {
          if (checked) next.set(student.id, toTarget(student));
          else next.delete(student.id);
        }
        return next;
      });
    },
    [students],
  );

  const openForOne = (student: RosterStudent) => {
    setDialogTargets([toTarget(student)]);
    setDialogOpen(true);
  };
  const openForMany = () => {
    setDialogTargets([...selected.values()]);
    setDialogOpen(true);
  };
  const closeDialog = () => {
    setDialogOpen(false);
    setDialogTargets([]);
  };

  const handleSubmit = async (form: ChangeClassForm) => {
    const targets = dialogTargets;
    setSubmitting(true);
    try {
      const requests = buildChangeClassRequests(targets, form);
      const failed: ChangeClassTarget[] = [];

      for (const request of requests) {
        try {
          const res = await apiFetch("/api/students", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(request),
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || "Request failed");
          }
        } catch {
          const target = targets.find((t) => t.id === request.id);
          if (target) failed.push(target);
        }
      }

      queryClient.invalidateQueries({ queryKey: queryKeys.students });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard", currentTenantId] });

      const moved = requests.length - failed.length;
      if (failed.length === 0) {
        toast.success(
          moved === 1
            ? `${targets[0]?.name ?? "Student"} moved to the new class`
            : `${moved} students moved to the new class`,
        );
        setSelected(new Map());
      } else {
        toast.error(
          `${moved} of ${requests.length} moved. ${failed.length} did not: ${failed
            .map((t) => t.name)
            .slice(0, 3)
            .join(", ")}${failed.length > 3 ? "…" : ""}`,
        );
        setSelected(new Map(failed.map((t) => [t.id, t])));
      }
      closeDialog();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
            <ArrowLeftRight className="size-3.5" aria-hidden="true" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
            Class Change
          </h1>
        </div>
        <span className="inline-flex items-center h-8 px-3 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-zinc-300 shadow-2xs shrink-0 tabular-nums">
          {totalItems} students
        </span>
      </div>

      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
        <SearchInput
          id="search_class_change"
          value={search}
          onChange={(val) => {
            setSearch(val);
            resetPage();
          }}
          placeholder="Search students..."
          delay={400}
          className="col-span-2 w-full sm:max-w-xs"
          inputClassName="rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 h-9 text-xs sm:text-sm placeholder:text-slate-400 pl-9 shadow-2xs"
        />
        <ClassSelect
          value={classFilter}
          onValueChange={(v) => {
            setClassFilter(v);
            resetPage();
          }}
          showAllOption
          className="col-span-2 w-full sm:w-[155px] h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 shadow-2xs text-xs font-medium text-slate-700 dark:text-zinc-200"
          placeholder="All classes"
        />
        <Select
          value={genderFilter}
          onValueChange={(v) => {
            setGenderFilter(v);
            resetPage();
          }}
        >
          <SelectTrigger className="w-full sm:w-[140px] h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 shadow-2xs text-xs font-medium text-slate-700 dark:text-zinc-200">
            <SelectValue placeholder="All genders" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All genders</SelectItem>
            <SelectItem value="male">Male</SelectItem>
            <SelectItem value="female">Female</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v);
            resetPage();
          }}
        >
          <SelectTrigger className="w-full sm:w-[140px] h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 shadow-2xs text-xs font-medium text-slate-700 dark:text-zinc-200">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {!canEdit && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 px-3 py-2">
          <Eye className="size-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-xs text-amber-700 dark:text-amber-400 font-medium">
            Read-only mode: you need edit permission on Students to move a student.
          </span>
        </div>
      )}

      {selected.size > 0 && (
        <div className="flex items-center justify-between gap-2 rounded-full border border-[#0D9488]/25 bg-[#E6F4F1]/70 dark:bg-teal-950/25 px-3.5 sm:px-4 py-1.5 sm:py-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs sm:text-[13px] font-semibold text-[#0D9488] dark:text-teal-300 truncate">
              <span className="sm:hidden">{selected.size} selected</span>
              <span className="hidden sm:inline">
                {selected.size} student{selected.size === 1 ? "" : "s"} selected
              </span>
            </span>
            <button
              type="button"
              onClick={() => setSelected(new Map())}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0D9488]/80 dark:text-teal-300/80 hover:text-[#0F766E] shrink-0"
              aria-label="Clear selection"
            >
              <X className="size-3.5" />
              <span>Clear</span>
            </button>
          </div>
          <Button
            size="sm"
            className="h-8 rounded-full px-3 sm:px-3.5 bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold shrink-0"
            onClick={openForMany}
          >
            <MoveRight className="size-3.5 mr-1 sm:mr-1.5" />
            Change class
          </Button>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
        {isLoading ? (
          <StudentSkeleton />
        ) : (
          <ClassChangeTable
            students={students}
            isSelected={(id) => selected.has(id)}
            onToggle={toggleStudent}
            onToggleAll={toggleAllOnPage}
            onChange={openForOne}
            canChange={canEdit}
          />
        )}
      </div>

      {!isLoading && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onLimitChange={(limit) => {
            setItemsPerPage(limit);
            resetPage();
          }}
        />
      )}

      <ChangeClassDialog
        open={dialogOpen}
        targets={dialogTargets}
        submitting={submitting}
        onOpenChange={(open) => (open ? setDialogOpen(true) : closeDialog())}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

export function AdminPromotions({ initialTab }: { initialTab?: "individual" | "bulk" | "graduated" }) {
  return (
    <Suspense fallback={<StudentSkeleton />}>
      {initialTab === "bulk" ? (
        <BulkPromotionView />
      ) : initialTab === "graduated" ? (
        <GraduationView />
      ) : (
        <AdminClassChangeContent />
      )}
    </Suspense>
  );
}
