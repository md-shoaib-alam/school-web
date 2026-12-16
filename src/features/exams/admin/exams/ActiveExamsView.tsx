'use client';

import { useUrlTab } from "@/hooks/use-url-tab";
import { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ExamRecord, ClassOption } from './types';
import { ActiveExamsTabs, TabType } from './active/ActiveExamsTabs';
import { ActiveExamsPagination } from './active/ActiveExamsPagination';
import { ActiveExamsSkeleton } from './active/ActiveExamsSkeleton';
import { ActiveExamsEmptyState } from './active/ActiveExamsEmptyState';
import { ActiveExamTableRow, ActiveExamMobileCard, ProcessedExam } from './active/ActiveExamTableRow';
import { useActiveExamsData } from './active/useActiveExamsData';
import { ExamDetailView } from './detail/ExamDetailView';

interface ActiveExamsViewProps {
  exams: ExamRecord[];
  classes: ClassOption[];
  loadingExams: boolean;
  deleting: boolean;
  handleDelete: (id: string | string[]) => Promise<void>;
  setEditForm: (form: any) => void;
  setEditOpen: (open: boolean) => void;
  handleOpenViewResults: (exam: ExamRecord) => Promise<void>;
  onOpenResultsEntry?: (exam: ExamRecord | null) => Promise<void>;
  formatDate: (d: string) => string;
  formatTime: (t: any) => string;
  getStatusBadge: (s: string) => React.ReactNode;
  getExamTypeBadge: (t: string) => React.ReactNode;
  classFilter: string;
  setClassFilter: (c: string) => void;
  onNewExamClick?: () => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onRefreshData?: () => void;
  onDetailModeChange?: (inDetail: boolean) => void;
  onOpenExamDetail?: (exam: ProcessedExam) => void;
}

export function ActiveExamsView({
  exams,
  classes,
  loadingExams,
  deleting,
  handleDelete,
  setEditForm,
  setEditOpen,
  handleOpenViewResults,
  onOpenResultsEntry,
  onNewExamClick,
  searchQuery: externalSearchQuery,
  onSearchChange: externalOnSearchChange,
  onRefreshData,
  onDetailModeChange,
  onOpenExamDetail,
}: ActiveExamsViewProps) {
  const [activeTab, setActiveTab] = useUrlTab("all", ["all", "upcoming", "in_progress", "completed", "draft"]);
  const [internalSearchQuery, setInternalSearchQuery] = useState<string>('');
  const searchQuery = externalSearchQuery !== undefined ? externalSearchQuery : internalSearchQuery;

  const [selectedExamDetail, setSelectedExamDetail] = useState<ProcessedExam | null>(null);

  const [selectedExamIds, setSelectedExamIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const { processedExams, filteredExams, paginatedExams, totalPages } = useActiveExamsData({
    exams,
    activeTab,
    searchQuery,
    currentPage,
    pageSize,
  });

  // Keep selected exam detail synchronized with latest exams data
  const currentDetailExam = useMemo(() => {
    if (!selectedExamDetail) return null;
    return (
      processedExams.find(
        (e) =>
          e.id === selectedExamDetail.id ||
          (e.name.toLowerCase() === selectedExamDetail.name.toLowerCase() &&
            e.classId === selectedExamDetail.classId)
      ) || selectedExamDetail
    );
  }, [processedExams, selectedExamDetail]);

  useEffect(() => {
    onDetailModeChange?.(Boolean(currentDetailExam));
    return () => onDetailModeChange?.(false);
  }, [currentDetailExam, onDetailModeChange]);

  const allCurrentSelected =
    paginatedExams.length > 0 && paginatedExams.every((e) => selectedExamIds.includes(e.id));

  const toggleSelectAll = () => {
    if (allCurrentSelected) {
      setSelectedExamIds((prev) => prev.filter((id) => !paginatedExams.some((e) => e.id === id)));
    } else {
      const idsToAdd = paginatedExams.map((e) => e.id);
      setSelectedExamIds((prev) => Array.from(new Set([...prev, ...idsToAdd])));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedExamIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleDeleteExamIds = (ids: string[]) => {
    if (ids.length > 0) {
      handleDelete(ids);
    }
  };

  // If user clicked into an exam, display the full ExamDetailHub (Overview, Subjects, Preview, Publish)
  if (currentDetailExam) {
    return (
      <ExamDetailView
        exam={currentDetailExam}
        onBack={() => setSelectedExamDetail(null)}
        onEditExam={(fullExam) => {
          setEditForm(fullExam);
          setEditOpen(true);
        }}
        onEnterMarks={(examRecord) => {
          if (onOpenResultsEntry) {
            onOpenResultsEntry(examRecord);
          } else {
            handleOpenViewResults(examRecord);
          }
        }}
        onViewResults={handleOpenViewResults}
        onRefreshData={onRefreshData}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Tab Filter Navigation with integrated search */}
      <ActiveExamsTabs
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setCurrentPage(1);
        }}
        searchQuery={searchQuery}
        onSearchChange={externalOnSearchChange || setInternalSearchQuery}
      />

      {/* Mobile Card List (< sm) */}
      <div className="sm:hidden space-y-3">
        {loadingExams ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3 animate-pulse">
              <div className="h-4 w-32 rounded-full bg-slate-200 dark:bg-zinc-800" />
              <div className="h-3 w-44 rounded-full bg-slate-100 dark:bg-zinc-800" />
              <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-zinc-800">
                <div className="h-5 w-20 rounded-full bg-slate-100 dark:bg-zinc-800" />
                <div className="h-4 w-24 rounded-full bg-slate-100 dark:bg-zinc-800" />
              </div>
            </div>
          ))
        ) : paginatedExams.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-foreground">No exams found</p>
            <p className="text-xs text-muted-foreground">Create a new exam to get started.</p>
          </div>
        ) : (
          paginatedExams.map((exam) => (
            <ActiveExamMobileCard
              key={exam.id}
              exam={exam}
              onViewDetails={handleOpenViewResults}
              onViewExamDetail={(detailExam) => {
                if (onOpenExamDetail) {
                  onOpenExamDetail(detailExam);
                } else {
                  setSelectedExamDetail(detailExam);
                }
              }}
              onEdit={(fullExam) => {
                setEditForm(fullExam);
                setEditOpen(true);
              }}
              onDelete={handleDeleteExamIds}
              deleting={deleting}
              allExams={exams}
            />
          ))
        )}
      </div>

      {/* Desktop Table Card (>= sm) */}
      <div className="hidden sm:block bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 rounded-2xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#E6F4F1]/60 dark:bg-[#0D9488]/10 hover:bg-[#E6F4F1]/60 dark:hover:bg-[#0D9488]/10 border-b border-slate-200/70 dark:border-zinc-800">
                <TableHead className="w-12 h-11 text-center px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">#</TableHead>
                <TableHead className="h-11 pl-4 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">Exam Name</TableHead>
                <TableHead className="hidden md:table-cell text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">Class</TableHead>
                <TableHead className="hidden sm:table-cell text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">Type</TableHead>
                <TableHead className="hidden lg:table-cell text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">Start Date</TableHead>
                <TableHead className="hidden lg:table-cell text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">End Date</TableHead>
                <TableHead className="hidden md:table-cell text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">Status</TableHead>
                <TableHead className="w-24 pr-4 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingExams ? (
                <ActiveExamsSkeleton />
              ) : paginatedExams.length === 0 ? (
                <ActiveExamsEmptyState onNewExamClick={onNewExamClick} />
              ) : (
                paginatedExams.map((exam, idx) => (
                  <ActiveExamTableRow
                    key={exam.id}
                    exam={exam}
                    rowNumber={(currentPage - 1) * pageSize + idx + 1}
                    onViewDetails={handleOpenViewResults}
                    onViewExamDetail={(detailExam) => {
                      if (onOpenExamDetail) {
                        onOpenExamDetail(detailExam);
                      } else {
                        setSelectedExamDetail(detailExam);
                      }
                    }}
                    onEdit={(fullExam) => {
                      setEditForm(fullExam);
                      setEditOpen(true);
                    }}
                    onDelete={handleDeleteExamIds}
                    deleting={deleting}
                    allExams={exams}
                  />
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination Footer (shared for Mobile Cards & Desktop Table) */}
      <ActiveExamsPagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalItems={filteredExams.length}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
    </div>
  );
}
