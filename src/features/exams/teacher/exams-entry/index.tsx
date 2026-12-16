"use client";

import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, School } from "lucide-react";

// Subcomponents
import { ExamsSkeleton } from "./exams-skeleton";
import { ExamsSelector } from "./exams-selector";
import { ExamDetailsBanner } from "./exam-details-banner";
import { ResultsSummary } from "./results-summary";
import { ResultsTable } from "./results-table";
import { useTeacherExams } from "./useTeacherExams";

export function TeacherExamsEntry() {
  const {
    classes,
    exams,
    selectedClass,
    selectedExamId,
    selectedExam,
    resultRows,
    loadingClasses,
    loadingExams,
    loadingStudents,
    savingResults,
    isPublishing,
    resultSummary,
    handleClassChange,
    handleExamChange,
    handleUpdateMark,
    handleSaveDraft,
    handlePublish,
  } = useTeacherExams();

  if (loadingClasses) {
    return <ExamsSkeleton />;
  }

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
            <BookOpen className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
            School Exams &amp; Marks
          </h1>
        </div>
      </div>

      {/* Persistent Selectors Card */}
      <ExamsSelector
        classes={classes}
        selectedClass={selectedClass}
        onClassChange={handleClassChange}
        exams={exams}
        selectedExamId={selectedExamId}
        onExamChange={handleExamChange}
        loadingExams={loadingExams}
        hasSelectedExam={!!selectedExam}
      />

      {/* Conditional Views */}
      {!selectedExam ? (
        <Card className="rounded-2xl border-dashed border-2 border-slate-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 shadow-2xs">
          <CardContent className="py-16 px-4 text-center text-muted-foreground">
            {selectedClass ? (
              <>
                <div className="size-12 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="size-6" />
                </div>
                <p className="text-base sm:text-lg font-bold text-foreground">
                  Please select an exam to continue
                </p>
                <p className="text-xs sm:text-sm mt-1">
                  Pick an exam from your assigned subjects above to start entering
                  results.
                </p>
              </>
            ) : (
              <>
                <div className="size-12 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center mx-auto mb-3">
                  <School className="size-6" />
                </div>
                <p className="text-base sm:text-lg font-bold text-foreground">No Class Selected</p>
                <p className="text-xs sm:text-sm mt-1">
                  Choose a class at the top to see available exams.
                </p>
              </>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
          {/* Exam Info Card */}
          <ExamDetailsBanner exam={selectedExam} />

          {/* Results Summary Mini Cards */}
          <ResultsSummary
            total={resultSummary.total}
            pass={resultSummary.pass}
            fail={resultSummary.fail}
            pending={resultSummary.pending}
          />

          {/* Scoring Table Card */}
          <ResultsTable
            loadingStudents={loadingStudents}
            resultRows={resultRows}
            onUpdateMark={handleUpdateMark}
            selectedExamStatus={selectedExam.status}
            savingResults={savingResults}
            isPublishing={isPublishing}
            onSaveDraft={handleSaveDraft}
            onPublish={handlePublish}
          />
        </div>
      )}
    </div>
  );
}
