'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { FileSpreadsheet, ArrowRight, Printer, Download } from 'lucide-react';
import { ProcessedExam } from '../active/ActiveExamTableRow';
import { fetchAllStudents, apiFetch } from '@/lib/api';

interface ExamPreviewResultTabProps {
  exam: ProcessedExam;
  onNavigatePublish: () => void;
}

export function ExamPreviewResultTab({ exam, onNavigatePublish }: ExamPreviewResultTabProps) {
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<any[]>([]);
  const [subjectResults, setSubjectResults] = useState<Record<string, Record<string, number>>>({}); // subjectId -> { studentId: marks }
  const [selectedSection, setSelectedSection] = useState('all');

  const subjects = useMemo(() => exam.subjects || [], [exam.subjects]);

  // Distinct subjects (deduplicated by name) — 5 subjects even if exam spans 2 sections
  const distinctSubjects = useMemo(() => exam.distinctSubjects || [], [exam.distinctSubjects]);

  // Load students for this class and result marks for each subject
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setLoading(true);
      try {
        // Collect all distinct classIds involved in this exam cycle (e.g. Class 1-A and Class 1-B)
        const classIds = Array.from(
          new Set(
            subjects
              .map((s) => s.fullExam?.classId)
              .filter((cId): cId is string => Boolean(cId))
          )
        );

        let studentList: any[] = [];
        if (classIds.length > 1) {
          const studentLists = await Promise.all(
            classIds.map((cId) => fetchAllStudents({ classId: cId }))
          );
          studentList = studentLists.flat();
        } else {
          studentList = await fetchAllStudents({ classId: exam.classId });
        }

        // Deduplicate students by id
        const uniqueStudentsMap = new Map<string, any>();
        studentList.forEach((s) => {
          if (s?.id) uniqueStudentsMap.set(s.id, s);
        });
        const deduplicatedStudents = Array.from(uniqueStudentsMap.values());

        if (!isMounted) return;

        // Fetch results for ALL section exam papers concurrently (all 10 if 2 sections)
        const resultsMap: Record<string, Record<string, number>> = {};
        const resultStudentIds = new Set<string>();
        await Promise.all(
          subjects.map(async (sub) => {
            try {
              const res = await apiFetch(`/api/exams/results?examId=${sub.id}`);
              if (res.ok) {
                const data = await res.json();
                const list = data.results || [];
                const marksMap: Record<string, number> = {};
                list.forEach((r: any) => {
                  marksMap[r.studentId] = Number(r.marksObtained);
                  if (r.studentId) resultStudentIds.add(r.studentId);
                });
                resultsMap[sub.id] = marksMap;
              }
            } catch {
              // fallback gracefully
            }
          })
        );

        const isLocked =
          exam.status === 'completed' ||
          exam.isPublished ||
          (subjects.length > 0 && subjects.every((s) => s.status === 'completed'));
        const latestExamDate = subjects.reduce((latest, sub) => {
          const d = typeof sub.fullExam?.date === 'string' ? sub.fullExam.date.slice(0, 10) : '';
          return d > latest ? d : latest;
        }, typeof exam.endDate === 'string' ? exam.endDate.slice(0, 10) : '');

        const eligibleStudents = deduplicatedStudents.filter((s) => {
          if (resultStudentIds.has(s.id)) return true;
          if (isLocked && resultStudentIds.size > 0) return false;
          if (latestExamDate && s.admissionDate) {
            const adm = String(s.admissionDate).slice(0, 10);
            if (adm > latestExamDate) return false;
          }
          return true;
        });

        if (isMounted) {
          setStudents(eligibleStudents);
          setSubjectResults(resultsMap);
        }
      } catch (err) {
        console.error('Failed to load matrix preview data', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [exam.classId, subjects]);

  // Helper to calculate Grade from percentage
  const calcGrade = (pct: number) => {
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B+';
    if (pct >= 60) return 'B';
    if (pct >= 50) return 'C';
    if (pct >= 40) return 'D';
    return 'F';
  };

  // Matrix rows — uses distinctSubjects (5 columns) and looks up the correct section paper per student
  const matrixRows = useMemo(() => {
    return students
      .filter((s: any) => {
        if (selectedSection === 'all') return true;
        const studentSec = s.section || (s.className ? s.className.split('-')[1]?.trim() : '');
        return studentSec === selectedSection;
      })
      .map((student: any) => {
        let studentTotal = 0;
        let totalPossible = 0;
        let hasAnyMarks = false;

        const studentSection = student.section || (student.className ? student.className.split('-')[1]?.trim() : '') || 'default';
        const marksBySubject: Record<string, number | string> = {};

        distinctSubjects.forEach((distinctSub) => {
          // Pick the exam ID for this student's section, fallback to 'default' or first available
          const examId =
            distinctSub.sectionExamIds[studentSection] ||
            distinctSub.sectionExamIds['default'] ||
            Object.values(distinctSub.sectionExamIds)[0];

          const fetchedMark = examId ? subjectResults[examId]?.[student.id] : undefined;
          if (fetchedMark !== undefined && fetchedMark !== null) {
            marksBySubject[distinctSub.subjectName] = fetchedMark;
            studentTotal += Number(fetchedMark);
            totalPossible += distinctSub.totalMarks || 100;
            hasAnyMarks = true;
          } else {
            marksBySubject[distinctSub.subjectName] = '-';
          }
        });

        const pct = hasAnyMarks && totalPossible > 0
          ? Number(((studentTotal / totalPossible) * 100).toFixed(1))
          : null;
        const grade = pct !== null ? calcGrade(pct) : '-';

        return {
          studentId: student.id,
          rollNumber: student.rollNumber || '-',
          studentName: student.name || 'Unnamed Student',
          marksBySubject,
          total: hasAnyMarks ? studentTotal : '-',
          percentage: pct !== null ? `${pct}%` : '-',
          grade,
        };
      });
  }, [students, distinctSubjects, subjectResults, selectedSection]);

  // Distinct sections for dropdown from real students
  const sections = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s: any) => {
      const sec = s.section || (s.className ? s.className.split('-')[1]?.trim() : '');
      if (sec) set.add(sec);
    });
    return Array.from(set);
  }, [students]);


  return (
    <div className="space-y-4">
      {/* Compact Toolbar */}
      <div className="flex flex-nowrap sm:flex-wrap items-center justify-between gap-1.5 sm:gap-2.5">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <span className="inline-flex h-8 sm:h-8.5 items-center rounded-full border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-semibold text-foreground shadow-2xs whitespace-nowrap shrink-0">
            {exam.className}
          </span>

          <Select value={selectedSection} onValueChange={setSelectedSection}>
            <SelectTrigger className="w-auto min-w-[96px] sm:w-36 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-[11px] sm:text-xs font-medium h-8 sm:h-8.5 px-2.5 sm:px-3.5 shadow-2xs">
              <SelectValue placeholder="All Sections" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1">
              <SelectItem value="all" className="rounded-xl text-xs">All Sections</SelectItem>
              {sections.map((sec) => (
                <SelectItem key={sec} value={sec} className="rounded-xl text-xs">
                  Section {sec}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          size="sm"
          onClick={onNavigatePublish}
          className="h-8 sm:h-8.5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold gap-1 sm:gap-1.5 px-3 sm:px-4 shadow-xs text-[11px] sm:text-xs cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span className="sm:hidden">Publish</span>
          <span className="hidden sm:inline">Proceed to Publish</span>
          <ArrowRight className="size-3.5" />
        </Button>
      </div>

      {/* Mobile Card List (< sm) */}
      <div className="sm:hidden space-y-2.5">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5">
              <Skeleton className="h-14 w-full rounded-xl" />
            </div>
          ))
        ) : matrixRows.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center text-sm text-muted-foreground">
            No student records found for this class.
          </div>
        ) : (
          matrixRows.map((row, idx) => (
            <div
              key={row.studentId || idx}
              className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 shadow-2xs space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">{row.studentName}</p>
                  <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                    Roll {row.rollNumber} · Total: {row.total} · {row.percentage === '-' ? '—' : String(row.percentage).endsWith('%') ? row.percentage : `${row.percentage}%`}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center justify-center font-bold text-[11px] px-2.5 py-0.5 rounded-full shrink-0 ${
                    row.grade.startsWith('A')
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : row.grade.startsWith('B')
                      ? 'bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]'
                      : row.grade.startsWith('C')
                      ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                      : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                  }`}
                >
                  {row.grade}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
                {distinctSubjects.map((distinctSub) => {
                  const mark = row.marksBySubject[distinctSub.subjectName];
                  return (
                    <div
                      key={distinctSub.subjectName}
                      className="flex items-center justify-between gap-1.5 rounded-lg bg-slate-50/80 dark:bg-zinc-800/40 px-2.5 py-1 text-[11px]"
                    >
                      <span className="text-muted-foreground truncate">{distinctSub.subjectName}</span>
                      <span className="font-semibold text-foreground tabular-nums shrink-0">
                        {mark !== undefined ? mark : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Tabulation Matrix Table (>= sm) */}
      <div className="hidden sm:block bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 rounded-2xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40">
              <TableRow className="border-b border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                <TableHead className="w-20 text-center font-semibold text-slate-500 dark:text-zinc-400 uppercase text-[11px] tracking-wider py-3.5">
                  Roll No.
                </TableHead>
                <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 py-3.5 pl-3">
                  Student Name
                </TableHead>
                {distinctSubjects.map((distinctSub) => (
                  <TableHead
                    key={distinctSub.subjectName}
                    className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 py-3.5 text-center min-w-20"
                  >
                    {distinctSub.subjectName}
                  </TableHead>
                ))}
                <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 py-3.5 text-center min-w-16">
                  Total
                </TableHead>
                <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 py-3.5 text-center min-w-16">
                  %
                </TableHead>
                <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 py-3.5 text-center min-w-16 pr-6">
                  Grade
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={distinctSubjects.length + 5} className="py-4">
                      <Skeleton className="h-6 w-full rounded" />
                    </TableCell>
                  </TableRow>
                ))
              ) : matrixRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={distinctSubjects.length + 5} className="text-center py-12 text-muted-foreground">
                    No student records found for this class.
                  </TableCell>
                </TableRow>
              ) : (
                matrixRows.map((row, idx) => (
                  <TableRow
                    key={row.studentId || idx}
                    className="border-b last:border-none border-slate-100 dark:border-zinc-800/80 hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    {/* Roll No */}
                    <TableCell className="text-center font-medium text-muted-foreground text-xs py-3.5 tabular-nums">
                      {row.rollNumber}
                    </TableCell>

                    {/* Student Name */}
                    <TableCell className="py-3.5 pl-3 font-semibold text-sm text-foreground whitespace-nowrap">
                      {row.studentName}
                    </TableCell>

                    {/* Subject Marks Columns */}
                    {distinctSubjects.map((distinctSub) => {
                      const mark = row.marksBySubject[distinctSub.subjectName];
                      return (
                        <TableCell
                          key={distinctSub.subjectName}
                          className="py-3.5 text-center font-medium text-sm text-foreground tabular-nums"
                        >
                          {mark !== undefined ? mark : '—'}
                        </TableCell>
                      );
                    })}

                    {/* Total */}
                    <TableCell className="py-3.5 text-center font-bold text-sm text-foreground tabular-nums">
                      {row.total}
                    </TableCell>

                    {/* Percentage */}
                    <TableCell className="py-3.5 text-center font-semibold text-sm text-foreground tabular-nums">
                      {row.percentage === '-' ? '—' : String(row.percentage).endsWith('%') ? row.percentage : `${row.percentage}%`}
                    </TableCell>

                    {/* Grade */}
                    <TableCell className="py-3.5 text-center pr-6">
                      <span
                        className={`inline-flex items-center justify-center font-bold text-xs px-2.5 py-0.5 rounded-full ${
                          row.grade.startsWith('A')
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : row.grade.startsWith('B')
                            ? 'bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]'
                            : row.grade.startsWith('C')
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                        }`}
                      >
                        {row.grade}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
