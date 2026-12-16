import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, BookOpen, Users, CalendarDays } from "lucide-react";
import { ExamRecord, formatDate } from "./types";

interface ExamDetailsBannerProps {
  exam: ExamRecord;
}

export function ExamDetailsBanner({ exam }: ExamDetailsBannerProps) {
  return (
    <Card className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
      <CardContent className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="size-9 sm:size-11 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] border border-[#0D9488]/20 flex items-center justify-center shrink-0">
              <FileText className="size-4 sm:size-5" />
            </div>
            <div className="space-y-1 min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-foreground truncate">
                {exam.name}
              </h3>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <BookOpen className="size-3.5 text-[#0D9488] dark:text-[#2DD4BF]" />
                  {exam.subjectName}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="size-3.5 text-[#0D9488] dark:text-[#2DD4BF]" />
                  {exam.className} - {exam.classSection}
                </span>
                <span className="flex items-center gap-1">
                  <CalendarDays className="size-3.5 text-[#0D9488] dark:text-[#2DD4BF]" />
                  {formatDate(exam.date)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="secondary" className="capitalize rounded-full px-2.5 py-0.5 text-[11px]">
              {exam.examType.replace("_", " ")}
            </Badge>
            {exam.status === "completed" ? (
              <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-full px-2.5 py-0.5 text-[11px]">
                Completed
              </Badge>
            ) : (
              <Badge className="bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF] border border-[#0D9488]/20 rounded-full px-2.5 py-0.5 text-[11px]">
                Draft
              </Badge>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 mt-3.5 pt-3 border-t border-slate-100 dark:border-zinc-800 text-xs sm:text-sm">
          <span className="font-medium text-muted-foreground">
            Total Marks:{" "}
            <span className="text-[#0D9488] dark:text-[#2DD4BF] font-bold tabular-nums">{exam.totalMarks}</span>
          </span>
          <span className="font-medium text-muted-foreground">
            Passing Marks:{" "}
            <span className="text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">{exam.passingMarks}</span>
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
