'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Trophy, ClipboardList, ChevronDown, Printer, Loader2, Download, FileCheck2
} from 'lucide-react';
import { ExamTable } from './ExamTable';
import { getGroupedExams } from './utils';
import { ExamRecord, ClassOption } from './types';

interface PublishedResultsViewProps {
  exams: ExamRecord[];
  classes: ClassOption[];
  academicYears: any[];
  currentAcademicYear: string;
  publishedAcademicYearFilter: string;
  setPublishedAcademicYearFilter: (year: string) => void;
  publishedClassFilter: string;
  setPublishedClassFilter: React.Dispatch<React.SetStateAction<string>>;
  printingLedgerClassId: string | null;
  handlePrintTabularLedger: (classId: string, className: string, classSection: string, templateId: string, examName?: string, isDownload?: boolean) => Promise<void>;
  loadingExams: boolean;
  deleting: boolean;
  handleDelete: (id: string | string[]) => Promise<void>;
  setEditForm: (form: any) => void;
  setEditOpen: (open: boolean) => void;
  handleOpenViewResults: (exam: ExamRecord) => Promise<void>;
  formatDate: (d: string) => string;
  formatTime: (t: any) => string;
  getStatusBadge: (s: string) => React.ReactNode;
  getExamTypeBadge: (t: string) => React.ReactNode;
}

export function PublishedResultsView({
  exams,
  classes,
  academicYears,
  currentAcademicYear,
  publishedAcademicYearFilter,
  setPublishedAcademicYearFilter,
  publishedClassFilter,
  setPublishedClassFilter,
  printingLedgerClassId,
  handlePrintTabularLedger,
  loadingExams,
  deleting,
  handleDelete,
  setEditForm,
  setEditOpen,
  handleOpenViewResults,
  formatDate,
  formatTime,
  getStatusBadge,
  getExamTypeBadge,
}: PublishedResultsViewProps) {
  const [expandedClasses, setExpandedClasses] = useState<Record<string, boolean>>({});

  const publishedFiltered = useMemo(() => {
    return exams.filter(exam => {
      const isPublished = exam.status === 'published' || exam.isPublished === true;
      if (!isPublished) return false;
      const matchAcademicYear = !publishedAcademicYearFilter || exam.academicYear === publishedAcademicYearFilter;
      const matchClass = publishedClassFilter === 'all' || exam.classId === publishedClassFilter;
      return matchAcademicYear && matchClass;
    });
  }, [exams, publishedAcademicYearFilter, publishedClassFilter]);

  const classesWithCompletedExams = useMemo(() => {
    return classes.filter(c => 
      publishedFiltered.some(e => e.classId === c.id)
    );
  }, [classes, publishedFiltered]);

  return (
    <div className="space-y-4 sm:space-y-6">
      {exams.filter(e => e.status === 'published' || e.isPublished === true).length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 sm:py-16 px-6 border border-slate-200/90 dark:border-zinc-800 rounded-2xl bg-card shadow-2xs text-center animate-in fade-in duration-300">
          <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
            <FileCheck2 className="size-6" aria-hidden="true" />
          </div>
          <h3 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">No Published Results</h3>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 max-w-sm leading-relaxed">
            Publish an exam&apos;s results once grading is complete to view class ledgers and scorecards here.
          </p>
        </div>
      ) : (
        <div className="space-y-4 animate-in fade-in duration-300">
          {/* Dual Filter Selectors for Published Results */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 bg-card p-2.5 sm:p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <div className="grid grid-cols-2 sm:flex sm:flex-1 sm:flex-row items-center gap-2 sm:gap-3">
              <div className="min-w-0 sm:w-[260px]">
                <Select value={publishedAcademicYearFilter} onValueChange={setPublishedAcademicYearFilter}>
                  <SelectTrigger className="w-full h-9 rounded-full px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-semibold border-slate-200/90 dark:border-zinc-800">
                    <div className="flex items-center gap-1 sm:gap-2 min-w-0 truncate">
                      <span className="hidden sm:inline text-muted-foreground font-normal shrink-0">Academic Year:</span>
                      <span className="sm:hidden text-muted-foreground font-normal shrink-0">Year:</span>
                      <span className="truncate"><SelectValue placeholder="Academic Year" /></span>
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {academicYears.map((ay: any) => (
                      <SelectItem key={ay.id} value={ay.name} className="text-xs font-medium rounded-lg">
                        {ay.name} {ay.isCurrent ? '(Current)' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="min-w-0 sm:w-[220px]">
                <Select value={publishedClassFilter} onValueChange={setPublishedClassFilter}>
                  <SelectTrigger className="w-full h-9 rounded-full px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-semibold border-slate-200/90 dark:border-zinc-800">
                    <div className="flex items-center gap-1 sm:gap-2 min-w-0 truncate">
                      <span className="text-muted-foreground font-normal shrink-0">Class:</span>
                      <span className="truncate"><SelectValue placeholder="All Classes" /></span>
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="all" className="text-xs font-medium rounded-lg">All Classes</SelectItem>
                    {classes.map((c: any) => (
                      <SelectItem key={c.id} value={c.id} className="text-xs font-medium rounded-lg">
                        {c.name} - {c.section}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {(publishedAcademicYearFilter !== currentAcademicYear || publishedClassFilter !== 'all') && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => { setPublishedAcademicYearFilter(currentAcademicYear); setPublishedClassFilter('all'); }}
                className="text-xs text-brand hover:text-brand hover:bg-brand/10 h-9 px-3.5 rounded-full transition-colors shrink-0"
              >
                Clear Filters
              </Button>
            )}
          </div>

          {classesWithCompletedExams.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 px-6 border border-slate-200/90 dark:border-zinc-800 rounded-2xl bg-card shadow-2xs text-center animate-in fade-in duration-300">
              <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
                <ClipboardList className="size-6" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold tracking-tight text-foreground">No matching published exams found</h3>
              <p className="text-xs text-muted-foreground mt-1.5 max-w-sm leading-relaxed">No finalized exams match your selected filters. Try clearing or modifying your selections.</p>
              <Button 
                onClick={() => { setPublishedAcademicYearFilter(currentAcademicYear); setPublishedClassFilter('all'); }}
                variant="outline" 
                size="sm" 
                className="mt-5 h-9 px-4 rounded-full border-brand/30 hover:bg-brand/10 text-brand dark:text-blue-300"
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:gap-4">
              {classesWithCompletedExams.map((c: any) => {
                const isExpanded = !!expandedClasses[c.id];
                const classExams = publishedFiltered.filter(e => e.classId === c.id);
                
                return (
                  <Card 
                    key={c.id} 
                    className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-xs overflow-hidden transition-all duration-300 hover:shadow-sm bg-card relative py-0 gap-0"
                  >
                      <button 
                        type="button"
                        onClick={() => setExpandedClasses(prev => ({ ...prev, [c.id]: !prev[c.id] }))}
                        className={`w-full text-left py-2.5 px-3.5 sm:px-4 flex items-center justify-between gap-2 cursor-pointer hover:bg-accent/40 transition-colors select-none ${isExpanded ? 'bg-brand/5 dark:bg-blue-500/10' : ''}`}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setExpandedClasses(prev => ({ ...prev, [c.id]: !prev[c.id] }));
                          }
                        }}
                      >
                        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                          <div className={`p-2 rounded-xl transition-all duration-300 shrink-0 ${isExpanded ? 'bg-brand text-white shadow-xs' : 'bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-400'}`}>
                            <Trophy className="size-4.5 sm:size-5" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm sm:text-base font-semibold text-foreground leading-tight truncate">
                              {c.name} - {c.section}
                            </h3>
                            <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">
                              {classExams.length} published exam{classExams.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 shrink-0">
                          <div className={`p-1.5 rounded-full transition-all duration-300 ${isExpanded ? 'bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-400' : 'bg-muted text-muted-foreground'}`}>
                            <ChevronDown className={`size-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                          </div>
                        </div>
                      </button>

                      {/* Collapsible Content */}
                      <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isExpanded ? 'max-h-[2500px] border-t border-slate-200/80 dark:border-slate-800' : 'max-h-0'}`}>
                        <div className="p-3 sm:p-4 bg-slate-50/70 dark:bg-muted/40 space-y-3 sm:space-y-4">
                          {getGroupedExams(classExams).map((group) => {
                            const groupKey = `${group.cycleName}::${group.academicYear}`;
                            return (
                              <Card key={groupKey} className="rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden bg-card">
                                <div className="px-3 sm:px-4 py-2.5 bg-slate-50/80 dark:bg-muted/60 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                                    <ClipboardList className="size-4 text-brand shrink-0" />
                                    <span className="font-semibold text-sm text-foreground truncate">{group.cycleName}</span>
                                    <Badge variant="outline" className="text-[10px] font-semibold px-2 py-0 rounded-full text-muted-foreground bg-background">
                                      {group.academicYear}
                                    </Badge>
                                  </div>
                                  <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
                                    <span className="text-xs text-muted-foreground font-medium">
                                      {group.exams.length} subject{group.exams.length !== 1 ? 's' : ''}
                                    </span>
                                    {(() => {
                                      const isPrintingLedger = printingLedgerClassId === c.id;
                                      return (
                                        <div className="flex items-center gap-2">
                                          <Button 
                                            variant="outline" 
                                            size="sm" 
                                            disabled={isPrintingLedger}
                                            onClick={() => {
                                              handlePrintTabularLedger(c.id, c.name, c.section, 'classic', group.cycleName, false);
                                            }}
                                            className="h-8 border-brand/30 hover:bg-brand/10 text-brand dark:text-blue-300 gap-1.5 rounded-full text-[11px] font-semibold px-3 shadow-2xs transition-colors flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                                          >
                                            {isPrintingLedger ? (
                                              <Loader2 className="size-3.5 animate-spin" />
                                            ) : (
                                              <ClipboardList className="size-3.5" />
                                            )}
                                            <span>Generate Result Sheet</span>
                                          </Button>
                                        </div>
                                      );
                                    })()}
                                  </div>
                                </div>
                                <div className="p-0">
                                  <ExamTable
                                    exams={group.exams} loading={loadingExams} searchTerm="" setSearchTerm={() => {}}
                                    onOpenEdit={(e) => { setEditForm({ ...e, totalMarks: String(e.totalMarks), passingMarks: String(e.passingMarks) }); setEditOpen(true); }}
                                    onDelete={handleDelete} deleting={deleting} formatDate={formatDate} formatTime={formatTime}
                                    getStatusBadge={getStatusBadge} getExamTypeBadge={getExamTypeBadge}
                                    onViewResults={handleOpenViewResults}
                                    classFilter={c.id} setClassFilter={() => {}}
                                    statusFilter="all" setStatusFilter={() => {}}
                                    classes={classes}
                                    hideClassFilter={true}
                                    flat={true}
                                    hideSearchAndFilter={true}
                                    readOnlyPublished={true}
                                  />
                                </div>
                              </Card>
                            );
                          })}
                        </div>
                      </div>
                    </Card>
                  );
                })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
