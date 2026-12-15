'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Pencil, FileText, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProcessedExam } from '../active/ActiveExamTableRow';
import { formatMockupDate } from '../active/activeExamsUtils';
import { ExamOverviewTab } from './ExamOverviewTab';
import { ExamSubjectsTab } from './ExamSubjectsTab';
import { ExamPreviewResultTab } from './ExamPreviewResultTab';
import { ExamPublishResultTab } from './ExamPublishResultTab';
import { ExamRecord } from '../types';

interface ExamDetailViewProps {
  exam: ProcessedExam;
  initialTab?: DetailTabType;
  onTabChange?: (tab: DetailTabType) => void;
  onBack: () => void;
  onEditExam: (exam: ExamRecord) => void;
  onEnterMarks: (exam: ExamRecord) => void;
  onViewResults: (exam: ExamRecord) => void;
  onRefreshData?: () => void;
}

export type DetailTabType = 'overview' | 'subjects' | 'preview' | 'publish';

export function ExamDetailView({
  exam,
  initialTab = 'overview',
  onTabChange,
  onBack,
  onEditExam,
  onEnterMarks,
  onViewResults,
  onRefreshData,
}: ExamDetailViewProps) {
  const [activeTab, setActiveTabState] = useState<DetailTabType>(initialTab);

  useEffect(() => {
    setActiveTabState(initialTab);
  }, [initialTab]);

  const setActiveTab = (tab: DetailTabType) => {
    setActiveTabState(tab);
    onTabChange?.(tab);
  };

  const primaryFullExam = exam.subjects?.[0]?.fullExam || {
    id: exam.id,
    name: exam.name,
    subjectName: '',
    className: exam.className,
    classSection: exam.classSection || '',
    classId: exam.classId,
    subjectId: '',
    examType: exam.examType,
    date: exam.startDate,
    startTime: '09:00',
    endTime: '12:00',
    status: exam.status as any,
    totalMarks: exam.totalMarks,
    passingMarks: 40,
  };

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const el = tabRefs.current[activeTab];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeTab]);

  return (
    <div className="space-y-5 animate-in fade-in-50 duration-200">
      {/* Top Breadcrumb Pill Bar */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-nowrap min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer group shrink-0"
          title="Back to all exams"
        >
          <ArrowLeft className="size-3.5 text-[#0D9488] transition-transform group-hover:-translate-x-0.5" />
          <span>Back</span>
        </button>

        <div className="inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-full border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-2.5 sm:px-3.5 text-[11px] sm:text-xs text-slate-400 min-w-0 overflow-x-auto no-scrollbar whitespace-nowrap">
          <button
            type="button"
            onClick={onBack}
            className="hover:text-foreground transition-colors cursor-pointer shrink-0"
          >
            Exams
          </button>
          <ChevronRight className="size-3 sm:size-3.5 shrink-0" />
          <button
            ref={(el) => { tabRefs.current['overview'] = el; }}
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`truncate max-w-[90px] sm:max-w-[140px] cursor-pointer shrink-0 ${
              activeTab === 'overview' ? 'font-semibold text-slate-700 dark:text-zinc-200' : 'hover:text-foreground'
            }`}
          >
            {exam.name}
          </button>
          {activeTab !== 'overview' && (
            <>
              <ChevronRight className="size-3 sm:size-3.5 shrink-0" />
              <span className="font-semibold text-slate-700 dark:text-zinc-200 whitespace-nowrap shrink-0">
                {activeTab === 'subjects' ? 'Subjects' : activeTab === 'preview' ? 'Preview Result' : 'Publish'}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main Header Card */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-4">
        <div className="flex items-center justify-between gap-3 min-w-0 sm:flex-1">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="size-9 sm:size-11 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center border border-[#0D9488]/20 shrink-0">
              <FileText className="size-4 sm:size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h1 className="text-base sm:text-xl font-bold text-foreground leading-tight truncate">{exam.name}</h1>
                {exam.isPublished ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF] border border-[#0D9488]/20">
                    Published
                  </span>
                ) : exam.status === 'completed' ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    Completed
                  </span>
                ) : exam.status === 'in_progress' ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4F1] text-[#0F766E] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF] border border-[#0D9488]/20">
                    In Progress
                  </span>
                ) : exam.status === 'upcoming' ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    Upcoming
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-zinc-800 text-foreground border border-slate-200 dark:border-zinc-700">
                    Draft
                  </span>
                )}
              </div>
              <p className="hidden sm:block text-xs text-muted-foreground mt-0.5 truncate">
                {exam.className} · {formatMockupDate(exam.startDate)} – {formatMockupDate(exam.endDate)}
              </p>
            </div>
          </div>

          {exam.status !== 'completed' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                onEditExam({
                  ...primaryFullExam,
                  name: exam.name,
                  rawIds: exam.rawIds,
                  subjects: exam.subjects,
                  subjectCount: exam.subjectCount,
                  className: exam.className,
                  classSection: exam.classSection || '',
                  cleanName: exam.name,
                } as any)
              }
              className="sm:hidden h-8 rounded-full border-slate-200/90 dark:border-zinc-800 text-foreground font-semibold gap-1.5 px-3 text-xs shadow-2xs hover:bg-[#E6F4F1]/60 hover:text-[#0F766E] hover:border-[#0D9488]/30 shrink-0 cursor-pointer"
            >
              <Pencil className="size-3.5 text-[#0D9488]" />
              <span>Edit</span>
            </Button>
          )}
        </div>

        <div className="sm:hidden flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-zinc-800/80 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{exam.className}</span>
          <span className="tabular-nums">{formatMockupDate(exam.startDate)} – {formatMockupDate(exam.endDate)}</span>
        </div>

        {exam.status !== 'completed' && (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              onEditExam({
                ...primaryFullExam,
                name: exam.name,
                rawIds: exam.rawIds,
                subjects: exam.subjects,
                subjectCount: exam.subjectCount,
                className: exam.className,
                classSection: exam.classSection || '',
                cleanName: exam.name,
              } as any)
            }
            className="hidden sm:inline-flex h-9 rounded-full border-slate-200/90 dark:border-zinc-800 text-foreground font-semibold gap-1.5 px-4 text-xs shadow-2xs hover:bg-[#E6F4F1]/60 hover:text-[#0F766E] hover:border-[#0D9488]/30 shrink-0 cursor-pointer"
          >
            <Pencil className="size-3.5 text-[#0D9488]" />
            <span>Edit Exam</span>
          </Button>
        )}
      </div>

      {/* Sub-Navigation Pill Tabs */}
      <div className="flex items-center overflow-x-auto no-scrollbar">
        <div className="inline-flex items-center gap-1 p-1 rounded-full border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
          <button
            ref={(el) => { tabRefs.current['overview'] = el; }}
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] font-semibold'
                : 'text-slate-600 dark:text-zinc-400 hover:text-foreground'
            }`}
          >
            Overview
          </button>

          <button
            ref={(el) => { tabRefs.current['subjects'] = el; }}
            type="button"
            onClick={() => setActiveTab('subjects')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'subjects'
                ? 'bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] font-semibold'
                : 'text-slate-600 dark:text-zinc-400 hover:text-foreground'
            }`}
          >
            <span>Subjects</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
              activeTab === 'subjects'
                ? 'bg-[#0D9488] text-white'
                : 'bg-slate-100 dark:bg-zinc-800 text-muted-foreground'
            }`}>
              {exam.distinctSubjects?.length || exam.subjectCount || exam.subjects?.length || 0}
            </span>
          </button>

          <button
            ref={(el) => { tabRefs.current['preview'] = el; }}
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'preview'
                ? 'bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] font-semibold'
                : 'text-slate-600 dark:text-zinc-400 hover:text-foreground'
            }`}
          >
            Preview Result
          </button>

          <button
            ref={(el) => { tabRefs.current['publish'] = el; }}
            type="button"
            onClick={() => setActiveTab('publish')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'publish'
                ? 'bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] font-semibold'
                : 'text-slate-600 dark:text-zinc-400 hover:text-foreground'
            }`}
          >
            <span>Publish Result</span>
            {exam.isPublished && <CheckCircle2 className="size-3.5 text-[#0D9488]" />}
          </button>
        </div>
      </div>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <ExamOverviewTab exam={exam} onNavigateTab={(tab) => setActiveTab(tab)} />
      )}

      {activeTab === 'subjects' && (
        <ExamSubjectsTab
          exam={exam}
          onEnterMarks={onEnterMarks}
          onViewResults={onViewResults}
        />
      )}

      {activeTab === 'preview' && (
        <ExamPreviewResultTab
          exam={exam}
          onNavigatePublish={() => setActiveTab('publish')}
        />
      )}

      {activeTab === 'publish' && (
        <ExamPublishResultTab
          exam={exam}
          onSuccessPublished={() => {
            if (onRefreshData) onRefreshData();
          }}
        />
      )}
    </div>
  );
}
