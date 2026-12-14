'use client';

import { Tabs, TabsContent } from '@/components/ui/tabs';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { 
  TabLoadingSkeleton, 
  formatDate, 
  formatTime, 
  getStatusBadge, 
  getExamTypeBadge 
} from './exams/utils';

// Sub-components
import { ExamsHeader } from './exams/ExamsHeader';
import { ExamDialogs } from './exams/ExamDialogs';
import { ViewResultsDialog } from './exams/ViewResultsDialog';
import { ActiveExamsView } from './exams/ActiveExamsView';
import { PublishedResultsView } from './exams/PublishedResultsView';
import { TabulationLedgerPreviewPage } from './exams/TabulationLedgerPreviewPage';
import { useExamsState } from './exams/useExamsState';
import { CreateExamWizard } from './exams/CreateExamWizard';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { ExamDetailView, type DetailTabType } from './exams/detail/ExamDetailView';
import { groupExamsIntoProcessed, slugifyExamName } from './exams/active/useActiveExamsData';

// Dynamic loading for "Low Stack" performance optimization
const ResultsView = dynamic(() => import('./exams/ResultsView').then(m => m.ResultsView), {
  loading: () => <TabLoadingSkeleton />
});

function AdminExamsContent({
  initialTab = 'exams',
  initialExamSlug,
  initialDetailTab = 'overview',
}: {
  initialTab?: string;
  initialExamSlug?: string;
  initialDetailTab?: DetailTabType;
}) {
  const isDetailRoute = Boolean(initialExamSlug);
  const state = useExamsState(initialTab, { skipListFetch: isDetailRoute });
  const queryClient = useQueryClient();
  const router = useRouter();
  const { slug } = useParams<{ slug: string }>();
  const [searchQuery, setSearchQuery] = useState('');
  const [inExamDetail, setInExamDetail] = useState(isDetailRoute);

  const { data: detailData, isLoading: loadingDetail } = useQuery({
    queryKey: ['exam-detail', initialExamSlug],
    queryFn: async () => {
      const res = await apiFetch(`/api/exams/detail?slug=${encodeURIComponent(initialExamSlug!)}`);
      return res.json();
    },
    enabled: isDetailRoute,
  });

  const detailExam = useMemo(() => {
    if (!detailData?.data?.length) return null;
    return groupExamsIntoProcessed(detailData.data)[0] || null;
  }, [detailData]);

  if (state.addOpen) {
    return (
      <CreateExamWizard
        onCancel={() => state.setAddOpen(false)}
        classes={state.classes}
        subjects={state.subjects}
        academicYears={state.academicYears}
        currentAcademicYear={state.currentAcademicYear}
        teachers={state.teachers}
        onSuccess={() => {
          state.setAddOpen(false);
          queryClient.invalidateQueries({ queryKey: ['exams'] });
        }}
      />
    );
  }

  const examToEdit = state.editingExam || (state.editOpen && state.editForm?.id ? state.editForm : null);
  if (examToEdit) {
    return (
      <CreateExamWizard
        initialExam={examToEdit}
        onCancel={() => {
          state.setEditingExam(null);
          state.setEditOpen(false);
        }}
        classes={state.classes}
        subjects={state.subjects}
        academicYears={state.academicYears}
        currentAcademicYear={state.currentAcademicYear}
        teachers={state.teachers}
        onSuccess={() => {
          state.setEditingExam(null);
          state.setEditOpen(false);
          queryClient.invalidateQueries({ queryKey: ['exams'] });
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {isDetailRoute && state.activeTab === 'exams' ? (
        loadingDetail ? (
          <TabLoadingSkeleton />
        ) : detailExam ? (
          <ExamDetailView
            exam={detailExam}
            initialTab={initialDetailTab}
            onTabChange={(tab) => {
              const target =
                tab === 'overview'
                  ? `/${slug}/exams/${initialExamSlug}`
                  : `/${slug}/exams/${initialExamSlug}?tab=${tab}`;
              if (typeof window !== 'undefined') {
                window.history.replaceState(null, '', target);
              }
            }}
            onBack={() => router.push(`/${slug}/exams`)}
            onEditExam={(fullExam) => {
              state.setEditForm(fullExam as any);
              state.setEditingExam(fullExam);
              state.setEditOpen(true);
            }}
            onEnterMarks={(examRecord) => {
              state.openResultsEntry(examRecord);
            }}
            onViewResults={state.handleOpenViewResults}
            onRefreshData={() => {
              queryClient.invalidateQueries({ queryKey: ['exam-detail', initialExamSlug] });
              queryClient.invalidateQueries({ queryKey: ['exams'] });
            }}
          />
        ) : (
          <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-foreground">Exam not found</p>
            <button
              type="button"
              onClick={() => router.push(`/${slug}/exams`)}
              className="inline-flex h-9 items-center rounded-full bg-[#0D9488] px-4 text-xs font-semibold text-white cursor-pointer"
            >
              Back to Exams
            </button>
          </div>
        )
      ) : (
        <>
          {!inExamDetail && (
            <ExamsHeader 
              activeTab={state.activeTab}
              onExitResults={state.backToExams}
              onNewExamClick={() => state.setAddOpen(true)}
              academicYears={state.academicYears}
              currentAcademicYear={state.currentAcademicYear}
              selectedAcademicYear={state.publishedAcademicYearFilter || state.currentAcademicYear}
              onAcademicYearChange={state.setPublishedAcademicYearFilter}
            />
          )}

          <Tabs value={state.activeTab} onValueChange={(v) => v === 'exams' ? state.backToExams() : state.setActiveTab(v)}>

            <TabsContent value="exams" className="space-y-6">
              <ActiveExamsView
                exams={state.exams}
                classes={state.classes}
                loadingExams={state.loadingExams}
                deleting={state.deleting}
                handleDelete={state.handleDelete}
                setEditForm={(exam) => {
                  state.setEditForm(exam);
                  state.setEditingExam(exam);
                }}
                setEditOpen={state.setEditOpen}
                handleOpenViewResults={state.handleOpenViewResults}
                formatDate={formatDate}
                formatTime={formatTime}
                getStatusBadge={getStatusBadge}
                getExamTypeBadge={getExamTypeBadge}
                classFilter={state.classFilter}
                setClassFilter={state.setClassFilter}
                onNewExamClick={() => state.setAddOpen(true)}
                onOpenResultsEntry={state.openResultsEntry}
                onRefreshData={() => queryClient.invalidateQueries({ queryKey: ['exams'] })}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onDetailModeChange={setInExamDetail}
                onOpenExamDetail={(detailExam) => {
                  const examSlug = slugifyExamName(detailExam.name) || detailExam.id;
                  router.push(`/${slug}/exams/${examSlug}`);
                }}
              />
            </TabsContent>

        <TabsContent value="results">
          <ResultsView
            selectedExam={state.selectedExam} 
            exams={state.resultsExams} 
            classes={state.classes} 
            resultsClassId={state.resultsClassId}
            onResultsClassChange={state.handleResultsClassChange}
            resultRows={state.resultRows}
            loadingStudents={state.loadingStudents} 
            savingResults={state.savingResults}
            onBack={state.backToExams} 
            onSelectExam={state.openResultsEntry}
            onSave={state.handleSaveResults} 
            onPublish={state.handlePublish} 
            isPublishing={state.isPublishing}
            onUpdateMark={(id, m) => state.setResultRows(prev => prev.map(r => {
              if (r.studentId !== id) return r;
              const trimmed = m.trim();
              if (trimmed === '') {
                return { ...r, marksObtained: '', status: 'pending' };
              }
              const num = Number(trimmed);
              const totalMarks = state.selectedExam?.totalMarks || 100;
              const passingMarks = state.selectedExam?.passingMarks || 40;
              if (isNaN(num)) return r;
              const clamped = Math.max(0, Math.min(totalMarks, num));
              return {
                ...r,
                marksObtained: String(clamped),
                status: clamped >= passingMarks ? 'pass' : 'fail'
              };
            }))}
            onToggleAbsent={(id) => state.setResultRows(prev => prev.map(r => {
              if (r.studentId !== id) return r;
              if (r.status === 'absent') {
                return { ...r, marksObtained: '', status: 'pending' };
              }
              return { ...r, marksObtained: '', status: 'absent' };
            }))}
            formatDate={formatDate} 
            formatTime={formatTime}
            getStatusBadge={getStatusBadge} 
            getExamTypeBadge={getExamTypeBadge}
          />
        </TabsContent>

        <TabsContent value="published" className="space-y-6">
          {state.previewingLedgerClass ? (
            <TabulationLedgerPreviewPage
              classId={state.previewingLedgerClass.id}
              classNameStr={state.previewingLedgerClass.name}
              classSection={state.previewingLedgerClass.section}
              academicYear={state.publishedAcademicYearFilter || state.currentAcademicYear}
              initialTemplateId={state.previewingLedgerClass.templateId}
              examName={state.previewingLedgerClass.examName}
              onBack={() => state.setPreviewingLedgerClass(null)}
            />
          ) : (
            <PublishedResultsView
              exams={state.exams}
              classes={state.classes}
              academicYears={state.academicYears}
              currentAcademicYear={state.currentAcademicYear}
              publishedAcademicYearFilter={state.publishedAcademicYearFilter}
              setPublishedAcademicYearFilter={state.setPublishedAcademicYearFilter}
              publishedClassFilter={state.publishedClassFilter}
              setPublishedClassFilter={state.setPublishedClassFilter}
              printingLedgerClassId={state.printingLedgerClassId}
              handlePrintTabularLedger={state.handlePrintTabularLedger}
              loadingExams={state.loadingExams}
              deleting={state.deleting}
              handleDelete={state.handleDelete}
              setEditForm={(exam) => {
                state.setEditForm(exam);
                state.setEditingExam(exam);
              }}
              setEditOpen={state.setEditOpen}
              handleOpenViewResults={state.handleOpenViewResults}
              formatDate={formatDate}
              formatTime={formatTime}
              getStatusBadge={getStatusBadge}
              getExamTypeBadge={getExamTypeBadge}
            />
          )}
        </TabsContent>
      </Tabs>
        </>
      )}

      <ExamDialogs
        addOpen={state.addOpen} 
        setAddOpen={state.setAddOpen} 
        addForm={state.addForm} 
        setAddForm={state.setAddForm} 
        adding={state.adding} 
        onAdd={state.handleCreate}
        editOpen={state.editOpen} 
        setEditOpen={state.setEditOpen} 
        editForm={state.editForm} 
        setEditForm={state.setEditForm} 
        saving={state.saving} 
        onSave={state.handleUpdate}
        classes={state.classes} 
        subjects={state.subjects} 
        subjectsForClass={state.bulkSubjectsForClass} 
        editSubjectsForClass={[]}
        bulkRows={state.bulkRows} 
        selectedBulkCount={state.bulkSelected.size}
        toggleAllBulk={(c) => state.setBulkSelected(c ? new Set(state.bulkSubjectsForClass.map(s => s.id)) : new Set())}
        toggleBulkSubject={state.toggleBulkSubject} 
        updateBulkField={state.updateBulkField}
        academicYears={state.academicYears}
        currentAcademicYear={state.currentAcademicYear}
      />

      <ViewResultsDialog
        open={state.viewResultsOpen}
        onOpenChange={state.setViewResultsOpen}
        exam={state.viewResultsExam}
        results={state.viewResultsData}
        loading={state.loadingViewResults}
        formatDate={formatDate}
        formatTime={formatTime}
      />

    </div>
  );
}

export function AdminExams(props: {
  initialTab?: string;
  initialExamSlug?: string;
  initialDetailTab?: DetailTabType;
}) {
  return (
    <Suspense fallback={<TabLoadingSkeleton />}>
      <AdminExamsContent {...props} />
    </Suspense>
  );
}
