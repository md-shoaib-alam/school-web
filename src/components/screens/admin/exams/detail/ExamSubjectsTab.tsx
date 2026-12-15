'use client';

import React, { useState, useMemo } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Pencil,
  ClipboardList,
  Calculator,
  FlaskConical,
  BookOpen,
  Globe,
  Languages,
  Laptop,
  GraduationCap,
  Eye,
  Layers,
} from 'lucide-react';
import { ProcessedExam, ProcessedExamSubject } from '../active/ActiveExamTableRow';
import { ExamRecord } from '../types';

interface ExamSubjectsTabProps {
  exam: ProcessedExam;
  onEnterMarks: (exam: ExamRecord) => void;
  onViewResults: (exam: ExamRecord) => void;
}

// Function to return vibrant subject icon & container color matching Image 2
function getSubjectIcon(name: string) {
  const lower = (name || '').toLowerCase();
  if (lower.includes('math')) {
    return {
      bg: 'bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]',
      icon: <Calculator className="size-4" />,
    };
  }
  if (lower.includes('sci')) {
    return {
      bg: 'bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]',
      icon: <FlaskConical className="size-4" />,
    };
  }
  if (lower.includes('eng')) {
    return {
      bg: 'bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]',
      icon: <BookOpen className="size-4" />,
    };
  }
  if (lower.includes('soc') || lower.includes('s.s') || lower.includes('history') || lower.includes('geo')) {
    return {
      bg: 'bg-orange-500 text-white shadow-orange-500/20',
      icon: <Globe className="size-4" />,
    };
  }
  if (lower.includes('hin') || lower.includes('urdu') || lower.includes('sans')) {
    return {
      bg: 'bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]',
      icon: <Languages className="size-4" />,
    };
  }
  if (lower.includes('comp') || lower.includes('it') || lower.includes('tech') || lower.includes('code')) {
    return {
      bg: 'bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]',
      icon: <Laptop className="size-4" />,
    };
  }
  return {
    bg: 'bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]',
    icon: <GraduationCap className="size-4" />,
  };
}

export function ExamSubjectsTab({ exam, onEnterMarks, onViewResults }: ExamSubjectsTabProps) {
  const allSubjects = exam.subjects || [];
  const distinctSubjects = exam.distinctSubjects || [];
  const isMultiSection = distinctSubjects.length > 0 && allSubjects.length > distinctSubjects.length;

  // Distinct sections available in this exam
  const availableSections = useMemo(() => {
    const set = new Set<string>();
    allSubjects.forEach((s) => {
      const sec = s.fullExam?.classSection;
      if (sec) set.add(sec);
    });
    return Array.from(set).sort();
  }, [allSubjects]);

  const [selectedSection, setSelectedSection] = useState<string>('all');

  // Subjects filtered by section
  const subjects = useMemo(() => {
    if (selectedSection === 'all' || availableSections.length <= 1) return allSubjects;
    return allSubjects.filter((s) => (s.fullExam?.classSection || '') === selectedSection);
  }, [allSubjects, selectedSection, availableSections]);

  const handleGlobalEnterMarks = () => {
    const target = subjects.find((s) => s.status !== 'completed') || subjects[0];
    if (target) {
      onEnterMarks(target.fullExam);
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <span className="inline-flex h-8.5 items-center self-start sm:self-auto rounded-full border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-medium text-muted-foreground shadow-2xs">
          {isMultiSection
            ? `${distinctSubjects.length} subjects · ${availableSections.length} sections · ${allSubjects.length} papers`
            : `${subjects.length} subject${subjects.length !== 1 ? 's' : ''}`}
        </span>

        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
          {isMultiSection && availableSections.length > 1 && (
            <Select value={selectedSection} onValueChange={setSelectedSection}>
              <SelectTrigger className="flex-1 sm:flex-none sm:w-36 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs font-medium h-8.5 px-3.5 shadow-2xs">
                <SelectValue placeholder="All Sections" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl p-1">
                <SelectItem value="all" className="rounded-xl text-xs">All Sections</SelectItem>
                {availableSections.map((sec) => (
                  <SelectItem key={sec} value={sec} className="rounded-xl text-xs">Section {sec}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button
            size="sm"
            onClick={handleGlobalEnterMarks}
            className="flex-1 sm:flex-none h-8.5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold gap-1.5 px-4 shadow-xs text-xs cursor-pointer"
          >
            <Pencil className="size-3.5" />
            Enter Marks
          </Button>
        </div>
      </div>

      {/* Mobile Card List (< sm) */}
      <div className="sm:hidden space-y-2.5">
        {subjects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center text-sm text-muted-foreground">
            No subjects configured for this examination.
          </div>
        ) : (
          subjects.map((sub, idx) => {
            const iconStyle = getSubjectIcon(sub.subjectName);
            const isCompleted = sub.status === 'completed';

            return (
              <div
                key={sub.id || idx}
                className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 shadow-2xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`size-9 rounded-full ${iconStyle.bg} flex items-center justify-center shrink-0`}>
                      {iconStyle.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-sm text-foreground truncate">{sub.subjectName}</span>
                        {sub.fullExam?.classSection && (
                          <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]">
                            Sec {sub.fullExam.classSection}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                        {sub.teacherName || 'Assigned Teacher'}
                      </p>
                    </div>
                  </div>
                  {isCompleted ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 shrink-0">
                      Completed
                    </span>
                  ) : sub.status === 'in_progress' ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 shrink-0">
                      In Progress
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 shrink-0">
                      Not Started
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-zinc-800/80">
                  <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                    <strong className="text-foreground font-semibold">{sub.marksEnteredCount ?? 0}</strong> / {sub.totalStudents ?? 0} marks
                  </span>
                  <button
                    type="button"
                    onClick={() => (isCompleted ? onViewResults(sub.fullExam) : onEnterMarks(sub.fullExam))}
                    className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#E6F4F1] hover:bg-[#D1EDE7] text-[#0F766E] dark:bg-[#0D9488]/20 dark:hover:bg-[#0D9488]/30 dark:text-[#2DD4BF] transition-colors cursor-pointer"
                  >
                    {isCompleted ? 'View Results' : 'Enter Marks'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Subjects Table (>= sm) */}
      <div className="hidden sm:block bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 rounded-2xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40">
              <TableRow className="border-b border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                <TableHead className="w-12 text-center font-semibold text-slate-500 dark:text-zinc-400 uppercase text-[11px] tracking-wider py-3.5">#</TableHead>
                <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 py-3.5 pl-3">Subject</TableHead>
                <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 py-3.5">Teacher</TableHead>
                <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 py-3.5 text-center">
                  Students
                </TableHead>
                <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 py-3.5 text-center">
                  Marks Entered
                </TableHead>
                <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 py-3.5 text-center">Status</TableHead>
                <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 py-3.5 text-right pr-6">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subjects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                    No subjects configured for this examination.
                  </TableCell>
                </TableRow>
              ) : (
                subjects.map((sub, idx) => {
                  const iconStyle = getSubjectIcon(sub.subjectName);
                  const isCompleted = sub.status === 'completed';

                  return (
                    <TableRow
                      key={sub.id || idx}
                      className="border-b last:border-none border-slate-100 dark:border-zinc-800/80 hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                    >
                      {/* # Index */}
                      <TableCell className="text-center font-medium text-muted-foreground text-xs py-3.5">
                        {idx + 1}
                      </TableCell>

                      {/* Subject */}
                      <TableCell className="py-3.5 pl-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`size-8 rounded-full ${iconStyle.bg} flex items-center justify-center shrink-0`}
                          >
                            {iconStyle.icon}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-foreground">
                              {sub.subjectName}
                            </span>
                            {sub.fullExam?.classSection && (
                              <span className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]">
                                Section {sub.fullExam.classSection}
                              </span>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* Teacher */}
                      <TableCell className="py-3.5 text-sm font-medium text-slate-700 dark:text-zinc-300">
                        {sub.teacherName || 'Assigned Teacher'}
                      </TableCell>

                      {/* Total Students */}
                      <TableCell className="py-3.5 text-center text-sm font-medium text-foreground tabular-nums">
                        {sub.totalStudents ?? 0}
                      </TableCell>

                      {/* Marks Entered */}
                      <TableCell className="py-3.5 text-center text-sm font-semibold text-foreground tabular-nums">
                        {sub.marksEnteredCount ?? 0} / {sub.totalStudents ?? 0}
                      </TableCell>

                      {/* Status badge */}
                      <TableCell className="py-3.5 text-center">
                        {isCompleted ? (
                          <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800">
                            Completed
                          </span>
                        ) : sub.status === 'in_progress' ? (
                          <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800">
                            In Progress
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                            Not Started
                          </span>
                        )}
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="py-3.5 text-right pr-6">
                        {isCompleted ? (
                          <button
                            type="button"
                            onClick={() => onViewResults(sub.fullExam)}
                            className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#E6F4F1] hover:bg-[#D1EDE7] text-[#0F766E] dark:bg-[#0D9488]/20 dark:hover:bg-[#0D9488]/30 dark:text-[#2DD4BF] transition-colors cursor-pointer"
                          >
                            View
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onEnterMarks(sub.fullExam)}
                            className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#E6F4F1] hover:bg-[#D1EDE7] text-[#0F766E] dark:bg-[#0D9488]/20 dark:hover:bg-[#0D9488]/30 dark:text-[#2DD4BF] transition-colors cursor-pointer"
                          >
                            Enter Marks
                          </button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
