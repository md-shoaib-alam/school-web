"use client";

import { useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GraduationCap, Users, Loader2 } from "lucide-react";
import { ClassOption, StudentOption, PromotionRecord } from "./types";
import { GraduationsTable } from "./GraduationsTable";
import { getNumericGrade } from "./utils";

interface GraduatedTabProps {
  classes: ClassOption[];
  gradClassId: string;
  handleGradClassChange: (classId: string) => void;
  gradAcademicYear: string;
  setGradAcademicYear: (year: string) => void;
  gradRemarks: string;
  setGradRemarks: (remarks: string) => void;
  gradPreview: StudentOption[];
  gradSelectedIds: Set<string>;
  setGradSelectedIds: (ids: Set<string>) => void;
  toggleGradStudent: (id: string) => void;
  handleGraduate: () => void;
  gradSubmitting: boolean;
  graduations: PromotionRecord[];
  totalGraduations?: number;
  academicYearOptions?: string[];
  hideHistory?: boolean;
}

export function GraduatedTab({
  classes,
  gradClassId,
  handleGradClassChange,
  gradAcademicYear,
  setGradAcademicYear,
  gradRemarks,
  setGradRemarks,
  gradPreview,
  gradSelectedIds,
  setGradSelectedIds,
  toggleGradStudent,
  handleGraduate,
  gradSubmitting,
  graduations,
  totalGraduations,
  academicYearOptions = [],
  hideHistory = false,
}: GraduatedTabProps) {
  const yearOptions = academicYearOptions.length > 0
    ? academicYearOptions
    : (gradAcademicYear ? [gradAcademicYear] : []);

  const selectedYear = yearOptions.includes(gradAcademicYear)
    ? gradAcademicYear
    : (yearOptions[0] || "");

  useEffect(() => {
    if (selectedYear && gradAcademicYear !== selectedYear) {
      setGradAcademicYear(selectedYear);
    }
  }, [selectedYear, gradAcademicYear, setGradAcademicYear]);
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Quick Graduate Card */}
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
        <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
          <CardTitle className="text-sm sm:text-[15px] font-bold flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 shrink-0">
              <GraduationCap className="size-4" />
            </span>
            Quick Graduate / Pass-Out
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 space-y-4 sm:space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Class *</label>
              <Select value={gradClassId} onValueChange={handleGradClassChange}>
                <SelectTrigger className="w-full h-10 rounded-full px-4">
                  <SelectValue placeholder="Select class to graduate from" />
                </SelectTrigger>
                <SelectContent>
                  {classes
                    .sort((a, b) => getNumericGrade(b.grade) - getNumericGrade(a.grade))
                    .map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}-{c.section}, {c.studentCount} students
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Academic Year *</label>
              <Select
                value={selectedYear}
                onValueChange={setGradAcademicYear}
              >
                <SelectTrigger className="w-full h-10 rounded-full px-4">
                  <SelectValue placeholder="Select academic year" />
                </SelectTrigger>
                <SelectContent>
                  {yearOptions.map((y) => (
                    <SelectItem key={y} value={y}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Remarks */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Remarks <span className="normal-case font-normal">(optional)</span>
            </label>
            <Textarea
              placeholder="e.g. Batch of 2025, Passed out with distinction"
              value={gradRemarks}
              onChange={(e) => setGradRemarks(e.target.value)}
              rows={2}
              className="rounded-2xl resize-none px-4 py-2.5"
            />
          </div>

          {/* Student Selection */}
          {gradPreview.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <div className="flex items-center justify-between sm:justify-start gap-2 text-sm font-semibold text-foreground">
                  <div className="flex items-center gap-2">
                    <Users className="size-4 text-brand dark:text-blue-400 shrink-0" />
                    <span>Select students to graduate</span>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-brand/10 dark:bg-brand/20 px-2.5 py-0.5 text-[11px] font-semibold text-brand dark:text-blue-300 tabular-nums shrink-0">
                    {gradSelectedIds.size} / {gradPreview.length}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-1.5 w-full sm:w-auto">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full h-9 sm:h-8 px-3.5 text-xs font-medium cursor-pointer"
                    onClick={() => setGradSelectedIds(new Set(gradPreview.map((s) => s.id)))}
                  >
                    Select All
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full h-9 sm:h-8 px-3.5 text-xs font-medium cursor-pointer"
                    disabled={gradSelectedIds.size === 0}
                    onClick={() => setGradSelectedIds(new Set())}
                  >
                    Clear
                  </Button>
                </div>
              </div>
              <div
                data-lenis-prevent
                className="max-h-72 overflow-y-auto overscroll-contain rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card"
              >
                <Table>
                  <TableHeader className="sticky top-0 z-10 bg-slate-50/95 dark:bg-zinc-900/95 backdrop-blur-sm">
                    <TableRow className="border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                      <TableHead className="h-11 w-11 pl-4">
                        <Checkbox
                          checked={gradSelectedIds.size === gradPreview.length && gradPreview.length > 0}
                          onCheckedChange={(checked) => {
                            if (checked) setGradSelectedIds(new Set(gradPreview.map((s) => s.id)));
                            else setGradSelectedIds(new Set());
                          }}
                        />
                      </TableHead>
                      <TableHead className="hidden sm:table-cell h-11 w-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                        #
                      </TableHead>
                      <TableHead className="h-11 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                        Name
                      </TableHead>
                      <TableHead className="hidden sm:table-cell h-11 pr-5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">
                        Roll No.
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {gradPreview.map((s, i) => {
                      const selected = gradSelectedIds.has(s.id);
                      return (
                        <TableRow
                          key={s.id}
                          onClick={() => toggleGradStudent(s.id)}
                          className={`border-slate-100 dark:border-zinc-800/80 cursor-pointer transition-colors ${
                            selected
                              ? "bg-brand/5 dark:bg-brand/10 hover:bg-brand/10 dark:hover:bg-brand/15"
                              : "hover:bg-slate-50/80 dark:hover:bg-zinc-800/40"
                          }`}
                        >
                          <TableCell className="pl-4 py-3" onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={selected}
                              onCheckedChange={() => toggleGradStudent(s.id)}
                            />
                          </TableCell>
                          <TableCell className="hidden sm:table-cell py-3 text-xs text-muted-foreground tabular-nums">
                            {i + 1}
                          </TableCell>
                          <TableCell className="py-3 pr-4">
                            <div className="flex items-center justify-between gap-2 sm:block">
                              <span className="text-sm font-medium text-foreground truncate">{s.name}</span>
                              {s.rollNumber && (
                                <span className="sm:hidden inline-flex items-center rounded-full bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-zinc-300 tabular-nums shrink-0">
                                  #{s.rollNumber}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell py-3 pr-5 text-right">
                            {s.rollNumber ? (
                              <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-zinc-300 tabular-nums">
                                #{s.rollNumber}
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-3 border-t border-slate-100 dark:border-zinc-800">
            <p className="text-xs text-muted-foreground text-center sm:text-left">
              {gradSelectedIds.size > 0
                ? `${gradSelectedIds.size} student(s) selected to graduate`
                : "Select a class and at least one student to continue"}
            </p>
            <Button
              className="w-full sm:w-auto rounded-full h-10 px-5 bg-brand hover:bg-brand/90 text-white font-semibold cursor-pointer"
              onClick={handleGraduate}
              disabled={gradSubmitting || !gradClassId || !gradAcademicYear || gradSelectedIds.size === 0}
            >
              {gradSubmitting ? <Loader2 className="size-4 animate-spin" /> : <GraduationCap className="size-4" />}
              {gradSubmitting ? "Graduating..." : `Graduate ${gradSelectedIds.size} Student(s)`}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Graduation History */}
      {!hideHistory && (
        <GraduationsTable graduations={graduations} totalCount={totalGraduations} />
      )}
    </div>
  );
}
