'use client';

import { Card, CardContent } from '@/components/ui/card';
import { BookOpen, School, CheckCircle2 } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { ExamRecord, StudentResultRow } from './types';

// Sub-components
import { SelectionControls } from './results/SelectionControls';
import { ExamInfoCard } from './results/ExamInfoCard';
import { ResultsSummary } from './results/ResultsSummary';
import { ResultsTable } from './results/ResultsTable';

interface ResultsViewProps {
  selectedExam: ExamRecord | null;
  exams: ExamRecord[];
  classes: any[];
  resultsClassId: string;
  onResultsClassChange: (classId: string) => void;
  resultRows: StudentResultRow[];
  loadingStudents: boolean;
  savingResults: boolean;
  onBack: () => void;
  onSelectExam: (exam: ExamRecord | null) => void;
  onUpdateMark: (studentId: string, marks: string) => void;
  onToggleAbsent?: (studentId: string) => void;
  onSave: () => void;
  onPublish: () => void;
  isPublishing: boolean;
  formatDate: (date: string) => string;
  formatTime: (time: string | null | undefined) => string;
  getStatusBadge: (status: string) => React.ReactNode;
  getExamTypeBadge: (type: string) => React.ReactNode;
}

export function ResultsView({
  selectedExam,
  exams,
  classes,
  resultsClassId,
  onResultsClassChange,
  resultRows,
  loadingStudents,
  savingResults,
  onBack,
  onSelectExam,
  onUpdateMark,
  onToggleAbsent,
  onSave,
  onPublish,
  isPublishing,
  formatDate,
  formatTime,
  getStatusBadge,
  getExamTypeBadge,
}: ResultsViewProps) {
  const filteredExams = useMemo(() => {
    if (!resultsClassId) return [];
    return exams.filter(e => e.status !== 'cancelled' && e.status !== 'completed' && e.status !== 'published' && e.isPublished !== true);
  }, [exams, resultsClassId]);

  const [selectedExamGroup, setSelectedExamGroup] = useState<string>('');

  useEffect(() => {
    if (selectedExam) {
      const groupName = selectedExam.name.includes(' - ') ? selectedExam.name.split(' - ')[0] : selectedExam.name;
      queueMicrotask(() => setSelectedExamGroup(groupName));
    } else {
      queueMicrotask(() => setSelectedExamGroup(''));
    }
  }, [selectedExam]);

  const examGroups = useMemo(() => {
    const groups = new Set<string>();
    filteredExams.forEach(e => {
      const groupName = e.name.includes(' - ') ? e.name.split(' - ')[0] : e.name;
      groups.add(groupName);
    });
    return Array.from(groups);
  }, [filteredExams]);

  const subjectsInGroup = useMemo(() => {
    if (!selectedExamGroup) return [];
    return filteredExams.filter(e => {
      const groupName = e.name.includes(' - ') ? e.name.split(' - ')[0] : e.name;
      return groupName === selectedExamGroup;
    });
  }, [filteredExams, selectedExamGroup]);
  
  const resultSummary = {
    total: resultRows.length,
    pass: resultRows.filter((r) => r.status === 'pass').length,
    fail: resultRows.filter((r) => r.status === 'fail').length,
    pending: resultRows.filter((r) => r.status === 'pending').length,
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <SelectionControls 
        resultsClassId={resultsClassId}
        onResultsClassChange={onResultsClassChange}
        classes={classes}
        selectedExamGroup={selectedExamGroup}
        setSelectedExamGroup={setSelectedExamGroup}
        examGroups={examGroups}
        selectedExam={selectedExam}
        onSelectExam={onSelectExam}
        subjectsInGroup={subjectsInGroup}
        onBack={onBack}
        exams={exams}
      />

      {!selectedExam ? (
        <Card className="py-0 gap-0 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-950/60 shadow-none">
          <CardContent className="py-10 sm:py-16 px-4 text-center text-muted-foreground">
            {selectedExamGroup && subjectsInGroup.length === 0 ? (
              <>
                <div className="size-12 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="size-6" aria-hidden="true" />
                </div>
                <p className="text-base sm:text-lg font-semibold text-foreground">All Subjects Completed</p>
                <p className="text-xs sm:text-sm mt-1">All marks have been entered for &quot;{selectedExamGroup}&quot;. You can now review and publish the results from the Exams tab.</p>
              </>
            ) : resultsClassId ? (
              <>
                <div className="size-12 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="size-6" aria-hidden="true" />
                </div>
                <p className="text-base sm:text-lg font-semibold text-foreground">Select a Subject</p>
                <p className="text-xs sm:text-sm mt-1">Pick a subject above to start entering results.</p>
              </>
            ) : (
              <>
                <div className="size-12 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center mx-auto mb-3">
                  <School className="size-6" aria-hidden="true" />
                </div>
                <p className="text-base sm:text-lg font-semibold text-foreground">No Class Selected</p>
                <p className="text-xs sm:text-sm mt-1">Choose a class above to see available exams.</p>
              </>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
          <ExamInfoCard 
            selectedExam={selectedExam}
            formatDate={formatDate}
            formatTime={formatTime}
            getExamTypeBadge={getExamTypeBadge}
            getStatusBadge={getStatusBadge}
          />

          <ResultsSummary 
            total={resultSummary.total}
            pass={resultSummary.pass}
            fail={resultSummary.fail}
            pending={resultSummary.pending}
          />

          <ResultsTable 
            loadingStudents={loadingStudents}
            resultRows={resultRows}
            maxMarks={selectedExam.totalMarks || 100}
            onUpdateMark={onUpdateMark}
            onToggleAbsent={onToggleAbsent}
            onSave={onSave}
            onPublish={onPublish}
            savingResults={savingResults}
            isPublishing={isPublishing}
          />
        </div>
      )}
    </div>
  );
}
