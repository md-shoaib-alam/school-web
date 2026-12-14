"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, School, Trophy, BookOpen, ArrowLeft } from "lucide-react";
import type { ExamRecord } from "../types";

interface SelectionControlsProps {
  resultsClassId: string;
  onResultsClassChange: (classId: string) => void;
  classes: any[];
  selectedExamGroup: string;
  setSelectedExamGroup: (val: string) => void;
  examGroups: string[];
  selectedExam: ExamRecord | null;
  onSelectExam: (exam: ExamRecord | null) => void;
  subjectsInGroup: ExamRecord[];
  onBack: () => void;
  exams: ExamRecord[];
}

export function SelectionControls({
  resultsClassId,
  onResultsClassChange,
  classes,
  selectedExamGroup,
  setSelectedExamGroup,
  examGroups,
  selectedExam,
  onSelectExam,
  subjectsInGroup,
  onBack,
  exams,
}: SelectionControlsProps) {
  return (
    <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-zinc-900/50">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm sm:text-[15px] font-semibold flex items-center gap-2.5 min-w-0">
            <div className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center text-xs font-bold shrink-0">
              {selectedExam ? <CheckCircle2 className="size-4" aria-hidden="true" /> : "1"}
            </div>
            <span className="truncate">Select Class &amp; Subject</span>
          </CardTitle>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-[#E6F4F1]/60 hover:text-[#0F766E] hover:border-[#0D9488]/30 dark:hover:bg-zinc-800 px-3 text-xs font-medium text-slate-600 dark:text-zinc-300 shadow-2xs shrink-0 cursor-pointer gap-1.5"
            onClick={onBack}
          >
            <ArrowLeft className="size-3.5 text-[#0D9488]" aria-hidden="true" />
            <span>Exit</span>
            <span className="hidden sm:inline">Entry</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {/* Dropdown 1: Select Class */}
          <div className="min-w-0">
            <label htmlFor="results-class-select" className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.06em] block mb-1.5">Class</label>
            <Select value={resultsClassId} onValueChange={onResultsClassChange}>
              <SelectTrigger id="results-class-select" className="w-full h-9.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium shadow-2xs px-3.5">
                <div className="flex items-center gap-2 min-w-0">
                  <School className="size-3.5 text-[#0D9488] dark:text-teal-400 shrink-0" aria-hidden="true" />
                  <span className="truncate"><SelectValue placeholder="Choose a class..." /></span>
                </div>
              </SelectTrigger>
              <SelectContent className="max-h-60 rounded-2xl p-1">
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs">{c.grade} - {c.section}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Dropdown 2: Select Exam Group */}
          <div className="min-w-0">
            <label htmlFor="results-exam-select" className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.06em] block mb-1.5">Exam</label>
            <Select 
              value={selectedExamGroup} 
              onValueChange={(val) => {
                setSelectedExamGroup(val);
                onSelectExam(null); // Clear subject selection when changing exam group
              }}
              disabled={!resultsClassId}
            >
              <SelectTrigger id="results-exam-select" className={`w-full h-9.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium shadow-2xs px-3.5 ${!resultsClassId ? 'opacity-50' : ''}`}>
                <div className="flex items-center gap-2 min-w-0">
                  <Trophy className="size-3.5 text-[#0D9488] dark:text-teal-400 shrink-0" aria-hidden="true" />
                  <span className="truncate"><SelectValue placeholder="Select Exam..." /></span>
                </div>
              </SelectTrigger>
              <SelectContent className="max-h-60 rounded-2xl p-1">
                {examGroups.length > 0 ? (
                  examGroups.map((g) => (
                    <SelectItem key={g} value={g} className="rounded-xl text-xs">{g}</SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled className="rounded-xl text-xs">No active exams</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Dropdown 3: Select Subject */}
          <div className="min-w-0">
            <label htmlFor="results-subject-select" className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.06em] block mb-1.5">Subject</label>
            <Select 
              value={selectedExam?.id || ''} 
              onValueChange={(id) => {
                const exam = exams.find(e => e.id === id);
                if (exam) onSelectExam(exam);
              }}
              disabled={!selectedExamGroup}
            >
              <SelectTrigger id="results-subject-select" className={`w-full h-9.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium shadow-2xs px-3.5 ${!selectedExamGroup ? 'opacity-50' : ''}`}>
                <div className="flex items-center gap-2 min-w-0">
                  <BookOpen className="size-3.5 text-[#0D9488] dark:text-teal-400 shrink-0" aria-hidden="true" />
                  <span className="truncate"><SelectValue placeholder="Select Subject..." /></span>
                </div>
              </SelectTrigger>
              <SelectContent className="max-h-60 rounded-2xl p-1">
                {subjectsInGroup.length > 0 ? (
                  subjectsInGroup.map((e) => (
                    <SelectItem key={e.id} value={e.id} className="rounded-xl text-xs">
                      {e.subjectName}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled className="rounded-xl text-xs">All subjects completed</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
