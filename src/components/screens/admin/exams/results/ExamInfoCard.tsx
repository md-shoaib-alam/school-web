"use client";

import { Card, CardContent } from "@/components/ui/card";
import { FileText, BookOpen, Users, CalendarDays, Clock } from "lucide-react";
import type { ExamRecord } from "../types";

interface ExamInfoCardProps {
  selectedExam: ExamRecord;
  formatDate: (date: string) => string;
  formatTime: (time: string | null | undefined) => string;
  getExamTypeBadge: (type: string) => React.ReactNode;
  getStatusBadge: (status: string) => React.ReactNode;
}

export function ExamInfoCard({
  selectedExam,
  formatDate,
  formatTime,
  getExamTypeBadge,
  getStatusBadge,
}: ExamInfoCardProps) {
  return (
    <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <CardContent className="p-0">
        <div className="p-4 sm:px-5 sm:py-4 space-y-2.5">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-9 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                <FileText className="size-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-foreground truncate leading-tight">
                  {selectedExam.name}
                </h3>
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {selectedExam.subjectName} · {selectedExam.className} - {selectedExam.classSection}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
              {getExamTypeBadge(selectedExam.examType)}
              {getStatusBadge(selectedExam.status)}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <CalendarDays className="size-3.5 text-[#0D9488]" />
              {formatDate(selectedExam.date)}
            </span>
            {selectedExam.startTime && (
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="size-3.5 text-[#0D9488]" />
                {formatTime(selectedExam.startTime)} – {formatTime(selectedExam.endTime)}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 sm:px-5 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-800/30 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-700 px-3 py-0.5 font-medium text-muted-foreground">
            Total Marks <strong className="text-foreground tabular-nums">{selectedExam.totalMarks}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 border border-[#0D9488]/20 px-3 py-0.5 font-medium text-[#0F766E] dark:text-[#2DD4BF]">
            Passing <strong className="tabular-nums">{selectedExam.passingMarks}</strong>
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
