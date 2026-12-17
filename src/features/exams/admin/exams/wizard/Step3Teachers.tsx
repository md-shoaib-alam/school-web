'use client';

import { ArrowLeft, ArrowRight, UserCheck, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatToDdMmYyyy } from '@/lib/date';
import { ClassOption, SubjectOption } from '../types';
import { BulkSubjectRow } from './wizardTypes';

interface Step3TeachersProps {
  selectedClasses: ClassOption[];
  subjects: SubjectOption[];
  currentBulkRows: BulkSubjectRow[];
  teachers: any[];
  classTeacherAssignments: Record<string, string>;
  setClassTeacherAssignments: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onBack: () => void;
  onCancel: () => void;
  onNext: () => void;
}

export function Step3Teachers({
  selectedClasses,
  subjects,
  currentBulkRows,
  teachers,
  classTeacherAssignments,
  setClassTeacherAssignments,
  onBack,
  onCancel,
  onNext,
}: Step3TeachersProps) {
  const chosenUniversalRows = currentBulkRows.filter((r) => r.selected);

  return (
    <div className="bg-card border rounded-2xl p-4 sm:p-8 shadow-xs space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="size-8 sm:size-9 rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF] font-bold flex items-center justify-center text-sm shrink-0">
            3
          </div>
          <h2 className="text-sm sm:text-base font-bold text-foreground leading-tight truncate">
            Assign Teachers
          </h2>
        </div>
        <div className="text-[11px] sm:text-xs text-[#0F766E] dark:text-[#2DD4BF] font-semibold flex items-center gap-1.5 bg-[#E6F4F1]/80 dark:bg-[#0D9488]/15 px-3 py-1 rounded-full border border-[#0D9488]/20 shrink-0">
          <UserCheck className="size-3.5 shrink-0" />
          <span>
            {chosenUniversalRows.length * selectedClasses.length} Papers · {selectedClasses.length} {selectedClasses.length === 1 ? 'Class' : 'Classes'}
          </span>
        </div>
      </div>

      {/* Grouped Tables by Class Section */}
      <div className="space-y-6">
        {selectedClasses.map((cls, classIndex) => {
          const clsSubjects = subjects.filter((s) => s.classId === cls.id);

          return (
            <div key={cls.id} className="border border-slate-200/90 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-2xs bg-white dark:bg-zinc-900">
              {/* Class Category Header */}
              <div className="bg-slate-50/80 dark:bg-zinc-800/40 px-4 py-3 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] font-bold text-xs flex items-center justify-center shrink-0">
                    {cls.section || classIndex + 1}
                  </div>
                  <span className="font-semibold text-sm text-foreground truncate">
                    {cls.name} - Section {cls.section}
                  </span>
                </div>
                <Badge variant="secondary" className="rounded-full bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 text-[11px] font-medium px-2.5 py-0.5 shrink-0">
                  {classIndex + 1} of {selectedClasses.length}
                </Badge>
              </div>

              {/* Mobile Card List (< sm) */}
              <div className="sm:hidden divide-y divide-slate-100 dark:divide-zinc-800/80">
                {chosenUniversalRows.map((univRow) => {
                  const matchedSub = clsSubjects.find(
                    (s) => s.name.trim().toLowerCase() === univRow.key
                  );
                  const teacherKey = `${cls.id}_${univRow.key}`;
                  const currentTeacherId = matchedSub?.teacherId;
                  const currentTeacherObj = teachers.find((t) => t.id === currentTeacherId);
                  const currentTeacherName = currentTeacherObj?.name || (matchedSub as any)?.teacherName || 'Not Assigned';
                  const assignedTeacherId = classTeacherAssignments[teacherKey] ?? currentTeacherId ?? '';

                  return (
                    <div key={univRow.key} className="p-3.5 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                            <BookOpen className="size-3.5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-foreground truncate">{univRow.subjectName}</p>
                            <p className="text-[11px] text-muted-foreground tabular-nums">
                              {formatToDdMmYyyy(univRow.date)} · {univRow.startTime}–{univRow.endTime}
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-zinc-300 tabular-nums shrink-0">
                          {univRow.totalMarks} Marks
                        </span>
                      </div>

                      <Select
                        value={assignedTeacherId}
                        onValueChange={(val) => {
                          setClassTeacherAssignments((prev) => ({
                            ...prev,
                            [teacherKey]: val,
                          }));
                        }}
                      >
                        <SelectTrigger className="h-9 w-full rounded-full text-xs bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 px-3.5 shadow-2xs">
                          <SelectValue placeholder="Keep Assigned Teacher" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl max-h-56 p-1">
                          <SelectItem value={currentTeacherId || 'unassigned'} className="rounded-xl text-xs font-semibold text-[#0D9488]">
                            {currentTeacherName} (Default)
                          </SelectItem>
                          {teachers
                            .filter((t) => t.id !== currentTeacherId)
                            .map((t) => (
                              <SelectItem key={t.id} value={t.id} className="rounded-xl text-xs">
                                {t.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Class Subjects & Teachers Table (>= sm) */}
              <div className="hidden sm:block overflow-x-auto">
                <Table>
                  <TableHeader className="bg-slate-50/50 dark:bg-zinc-800/20">
                    <TableRow className="border-b border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                      <TableHead className="min-w-[200px] px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Subject</TableHead>
                      <TableHead className="min-w-[190px] px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Schedule</TableHead>
                      <TableHead className="w-28 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Marks</TableHead>
                      <TableHead className="min-w-[240px] px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 text-right">Assigned Teacher</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {chosenUniversalRows.map((univRow) => {
                      const matchedSub = clsSubjects.find(
                        (s) => s.name.trim().toLowerCase() === univRow.key
                      );

                      const teacherKey = `${cls.id}_${univRow.key}`;
                      const currentTeacherId = matchedSub?.teacherId;
                      const currentTeacherObj = teachers.find((t) => t.id === currentTeacherId);
                      const currentTeacherName = currentTeacherObj?.name || (matchedSub as any)?.teacherName || 'Not Assigned';
                      const assignedTeacherId = classTeacherAssignments[teacherKey] ?? currentTeacherId ?? '';

                      return (
                        <TableRow key={univRow.key} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 border-b border-slate-100 dark:border-zinc-800/80 last:border-0">
                          {/* Subject */}
                          <TableCell className="px-5 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                                <BookOpen className="size-3.5" />
                              </div>
                              <div className="min-w-0">
                                <span className="font-semibold text-sm text-foreground">
                                  {univRow.subjectName}
                                </span>
                                {univRow.code && (
                                  <span className="text-[11px] text-muted-foreground ml-1.5">({univRow.code})</span>
                                )}
                              </div>
                            </div>
                          </TableCell>

                          {/* Schedule */}
                          <TableCell className="px-4 py-3 text-xs text-slate-600 dark:text-zinc-300 tabular-nums">
                            <span className="font-medium text-foreground">{formatToDdMmYyyy(univRow.date)}</span>
                            <span className="text-muted-foreground ml-2">{univRow.startTime} – {univRow.endTime}</span>
                          </TableCell>

                          {/* Marks */}
                          <TableCell className="px-4 py-3">
                            <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-zinc-300 tabular-nums">
                              {univRow.totalMarks} Marks
                            </span>
                          </TableCell>

                          {/* Assigned Teacher Dropdown */}
                          <TableCell className="px-5 py-3 text-right">
                            <div className="flex justify-end">
                              <Select
                                value={assignedTeacherId}
                                onValueChange={(val) => {
                                  setClassTeacherAssignments((prev) => ({
                                    ...prev,
                                    [teacherKey]: val,
                                  }));
                                }}
                              >
                                <SelectTrigger className="h-8.5 w-full max-w-[240px] rounded-full text-xs bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 shadow-2xs">
                                  <SelectValue placeholder="Keep Assigned Teacher" />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl max-h-56 p-1">
                                  <SelectItem value={currentTeacherId || 'unassigned'} className="rounded-xl text-xs font-semibold text-[#0D9488]">
                                    {currentTeacherName} (Default)
                                  </SelectItem>
                                  {teachers
                                    .filter((t) => t.id !== currentTeacherId)
                                    .map((t) => (
                                      <SelectItem key={t.id} value={t.id} className="rounded-xl text-xs">
                                        {t.name}
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-3 pt-4 border-t ">
        <Button
          variant="outline"
          onClick={onBack}
          className="h-10 px-4 sm:px-5 rounded-full gap-2 shrink-0 whitespace-nowrap"
        >
          <ArrowLeft className="size-4 shrink-0" />
          <span>Back</span>
        </Button>
        <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end min-w-0">
          <Button variant="outline" onClick={onCancel} className="hidden sm:inline-flex h-10 px-5 rounded-full">
            Cancel
          </Button>
          <Button
            onClick={onNext}
            className="bg-[#0D9488] hover:bg-[#0F766E] text-white h-10 px-5 sm:px-6 rounded-full font-semibold gap-2 shadow-sm shadow-[#0D9488]/20 flex-1 sm:flex-initial justify-center whitespace-nowrap"
          >
            <span>
              Next<span className="hidden sm:inline">: Review &amp; Create</span>
            </span>
            <ArrowRight className="size-4 shrink-0" />
          </Button>
        </div>
      </div>
    </div>
  );
}
