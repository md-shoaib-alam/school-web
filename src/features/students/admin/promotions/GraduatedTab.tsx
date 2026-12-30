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
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Users className="size-4" />
                  <span>Select students to graduate</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="rounded-full h-8 text-xs" onClick={() => setGradSelectedIds(new Set(gradPreview.map((s) => s.id)))}>
                    Select All
                  </Button>
                  <Button variant="outline" size="sm" className="rounded-full h-8 text-xs" onClick={() => setGradSelectedIds(new Set())}>
                    Clear
                  </Button>
                </div>
              </div>
              <div 
                data-lenis-prevent
                className="max-h-72 overflow-y-auto overscroll-contain rounded-lg border bg-card"
              >
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">
                        <Checkbox
                          checked={gradSelectedIds.size === gradPreview.length && gradPreview.length > 0}
                          onCheckedChange={(checked) => {
                            if (checked) setGradSelectedIds(new Set(gradPreview.map((s) => s.id)));
                            else setGradSelectedIds(new Set());
                          }}
                        />
                      </TableHead>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead className="hidden sm:table-cell">Roll No.</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {gradPreview.map((s, i) => (
                      <TableRow key={s.id} className={gradSelectedIds.has(s.id) ? 'bg-brand/10 dark:bg-brand/15' : ''}>
                        <TableCell>
                          <Checkbox
                            checked={gradSelectedIds.has(s.id)}
                            onCheckedChange={() => toggleGradStudent(s.id)}
                          />
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">{i + 1}</TableCell>
                        <TableCell className="text-sm font-medium">{s.name}</TableCell>
                        <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">#{s.rollNumber}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Submit */}
          <Button
            className="w-full sm:w-auto rounded-full h-10 px-5 bg-brand hover:bg-brand/90 text-white font-semibold"
            onClick={handleGraduate}
            disabled={gradSubmitting || !gradClassId || !gradAcademicYear || gradSelectedIds.size === 0}
          >
            {gradSubmitting ? <Loader2 className="size-4 animate-spin" /> : <GraduationCap className="size-4" />}
            {gradSubmitting ? 'Graduating...' : `Graduate ${gradSelectedIds.size} Student(s)`}
          </Button>
        </CardContent>
      </Card>

      {/* Graduation History */}
      <GraduationsTable graduations={graduations} totalCount={totalGraduations} />
    </div>
  );
}
