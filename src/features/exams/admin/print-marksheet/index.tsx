'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { 
  FileText, Trophy, ChevronDown, Award, ClipboardList, Printer, Crown
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { api, apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAcademicYears } from '@/features/academics/hooks/use-academic-years';
import { MarksheetPreviewPage } from '../exams/MarksheetPreviewPage';
import { Badge } from '@/components/ui/badge';
import { getGroupedExams } from '../exams/utils';
import { ExamRecord } from '../exams/types';
import { ScreenSkeleton } from "@/components/ui/full-page-skeleton";
import { toast } from "sonner";
import { useAppStore } from "@/store/use-app-store";
import { useTenantMetadata } from "@/lib/graphql/hooks/platform.hooks";
import { PremiumUpgradeCard } from '../../../billing/admin/subscription/PremiumUpgradeCard';

const LoadingScreen = () => <ScreenSkeleton />;

export function AdminPrintMarksheetContent() {
  const { push } = useRouter();
  const { slug } = useParams();
  const searchParams = useSearchParams();
  const classIdParam = searchParams.get('classId') || '';

  // Subscription Plan check
  const { currentTenantId } = useAppStore();
  const { data: detailData, isLoading: isDetailLoading } = useTenantMetadata(currentTenantId || "");
  const tenant = detailData?.tenant;

  // Academic Years
  const { academicYears } = useAcademicYears();
  const currentAcademicYear = useMemo(() => {
    return academicYears.find((ay: any) => ay.isCurrent)?.name || '2024 - 2025';
  }, [academicYears]);

  // Settings for inline vs tab preview
  const [enableModalMarksheetPreview, setEnableModalMarksheetPreview] = useState<boolean>(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await apiFetch("/api/tenant-settings");
        if (res.ok) {
          const data = await res.json();
          setEnableModalMarksheetPreview(data.enableModalMarksheetPreview === true);
        }
      } catch (err) {
        console.error("Failed to load settings:", err);
      }
    };
    fetchSettings();
  }, []);

  // Filters
  const [publishedAcademicYearFilter, setPublishedAcademicYearFilter] = useState(currentAcademicYear);
  const [publishedClassFilter, setPublishedClassFilter] = useState('all');
  const [expandedClasses, setExpandedClasses] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (currentAcademicYear) {
      queueMicrotask(() => {
        setPublishedAcademicYearFilter(prev => prev === 'all' ? currentAcademicYear : prev);
      });
    }
  }, [currentAcademicYear]);

  // Queries
  const { data: examsData } = useQuery({
    queryKey: ['exams-print'],
    queryFn: async () => {
      const res = await apiFetch('/api/exams');
      return res.json();
    }
  });

  const { data: metadata } = useQuery({
    queryKey: ['classes-subjects-min-print'],
    queryFn: async () => {
      const [classes, subjects] = await Promise.all([
        api.get('/classes?mode=min'),
        api.get('/subjects?mode=min')
      ]);
      return { classes, subjects };
    },
    staleTime: 10 * 60 * 1000,
  });

  const exams = useMemo(() => {
    const data = examsData?.data || (Array.isArray(examsData) ? examsData : []);
    return (data as ExamRecord[]).filter(
      (e) => e.examType === "midterm" || e.examType === "final"
    );
  }, [examsData]);

  const classes = metadata?.classes || [];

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

  const examNameParam = searchParams.get('examName') || '';

  if (isDetailLoading) {
    return <LoadingScreen />;
  }

  if (tenant && tenant.plan.toLowerCase() === 'basic') {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-4 sm:py-8 w-full animate-in fade-in duration-300">
        <PremiumUpgradeCard
          className="w-full"
          onUpgrade={() => push(`/${slug}/manage-plan`)}
          onViewPlan={() => push(`/${slug}/manage-plan`)}
        />
      </div>
    );
  }

  if (classIdParam) {
    const activeClass = classes.find((c: any) => c.id === classIdParam);
    return (
      <MarksheetPreviewPage
        classId={classIdParam}
        classNameStr={activeClass?.name || 'Class'}
        classSection={activeClass?.section || ''}
        academicYear={publishedAcademicYearFilter || currentAcademicYear}
        examName={examNameParam}
        onBack={() => push(`/${slug}/print-marksheet`)}
      />
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs self-start">
          <span className="grid size-4 place-items-center text-brand dark:text-blue-400">
            <Award className="size-3.5" />
          </span>
          <h2 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            Print Marksheets
          </h2>
        </div>
      </div>

      {exams.filter(e => e.status === 'published' || e.isPublished === true).length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 sm:py-16 px-6 border border-slate-200/90 dark:border-zinc-800 rounded-2xl bg-card shadow-2xs text-center">
          <div className="relative w-36 h-28 sm:w-44 sm:h-32 mb-4 overflow-hidden">
            <Image
              src="/assets/admin/marksheet.avif"
              alt="No Published Exams"
              fill
              className="object-contain"
              sizes="180px"
            />
          </div>
          <h3 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
            No Published Exams
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 max-w-sm leading-relaxed">
            Publish an exam in the Exams section to generate and print student marksheets.
          </p>
          <Button
            onClick={() => push(`/${slug}/exams`)}
            className="mt-5 h-9 px-5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold shadow-2xs"
          >
            Go to Exams
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Dual Filter Selectors */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 bg-card p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
              <div className="w-full sm:w-[260px]">
                <Select value={publishedAcademicYearFilter} onValueChange={setPublishedAcademicYearFilter}>
                  <SelectTrigger className="w-full h-9 rounded-full px-3.5 text-xs font-semibold border-slate-200/90 dark:border-zinc-800">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground font-normal">Academic Year:</span>
                      <SelectValue placeholder="Select Academic Year" />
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

              <div className="w-full sm:w-[220px]">
                <Select value={publishedClassFilter} onValueChange={setPublishedClassFilter}>
                  <SelectTrigger className="w-full h-9 rounded-full px-3.5 text-xs font-semibold border-slate-200/90 dark:border-zinc-800">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground font-normal">Class:</span>
                      <SelectValue placeholder="All Classes" />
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
                className="text-xs text-brand dark:text-blue-400 hover:text-brand/80 hover:bg-brand/10 dark:hover:bg-blue-500/15 h-9 px-3.5 rounded-full transition-colors shrink-0"
              >
                Clear Filters
              </Button>
            )}
          </div>

          {classesWithCompletedExams.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 px-6 border border-slate-200/90 dark:border-zinc-800 rounded-2xl bg-card shadow-2xs text-center">
              <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
                <FileText className="size-6" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold tracking-tight text-foreground">No matching classes found</h3>
              <p className="text-xs text-muted-foreground mt-1.5 max-w-sm leading-relaxed">No classes with completed exams match your filters.</p>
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
            <>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold tracking-tight text-foreground/80">Select a Class to Preview Marksheets</h3>
              </div>
              <div className="flex flex-col gap-3 sm:gap-4">
                {classesWithCompletedExams.map((c: any) => {
                  const isExpanded = !!expandedClasses[c.id];
                  const classExams = publishedFiltered.filter(e => e.classId === c.id);
                  
                  return (
                    <Card 
                      key={c.id} 
                      className={`rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden transition-all duration-300 hover:shadow-sm bg-card relative py-0 gap-0 ${isExpanded ? 'border-l-4 border-l-brand' : ''}`}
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
                          <div className={`p-2 rounded-xl transition-all duration-300 shrink-0 ${isExpanded ? 'bg-brand text-white shadow-xs' : 'bg-brand/10 dark:bg-blue-500/15 text-brand dark:text-blue-400'}`}>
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
                          <div className={`p-1.5 rounded-full transition-all duration-300 ${isExpanded ? 'bg-brand/10 dark:bg-blue-500/15 text-brand dark:text-blue-400' : 'bg-muted text-muted-foreground'}`}>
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
                                    <ClipboardList className="size-4 text-brand dark:text-blue-400 shrink-0" />
                                    <span className="font-semibold text-sm text-foreground truncate">{group.cycleName}</span>
                                    <Badge variant="outline" className="text-[10px] font-semibold px-2 py-0 rounded-full text-muted-foreground bg-background">
                                      {group.academicYear}
                                    </Badge>
                                  </div>
                                  <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
                                    <span className="text-xs text-muted-foreground font-medium">
                                      {group.exams.length} subject{group.exams.length !== 1 ? 's' : ''}
                                    </span>
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (enableModalMarksheetPreview) {
                                          push(`/${slug}/print-marksheet?classId=${c.id}&examName=${encodeURIComponent(group.cycleName)}`);
                                        } else {
                                          toast.promise(
                                            (async () => {
                                              const { handleMarksheetPreviewNewTab } = await import('../exams/marksheetPrinter');
                                              await handleMarksheetPreviewNewTab({
                                                classId: c.id,
                                                classNameStr: c.name,
                                                classSection: c.section,
                                                academicYear: publishedAcademicYearFilter || currentAcademicYear,
                                                examName: group.cycleName
                                              });
                                            })(),
                                            {
                                              loading: 'Loading marksheet workspace...',
                                              success: 'Marksheet workspace opened in a new tab!',
                                              error: 'Failed to load marksheet workspace',
                                            }
                                          );
                                        }
                                      }}
                                      className="h-8 border-brand/30 hover:bg-brand/10 dark:hover:bg-blue-500/15 text-brand dark:text-blue-300 gap-1.5 rounded-full text-[11px] font-semibold px-3 shadow-2xs transition-colors flex items-center justify-center font-sans"
                                    >
                                      <Printer className="size-3.5" />
                                      <span>Generate Marksheets</span>
                                    </Button>
                                  </div>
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
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function AdminPrintMarksheet() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <AdminPrintMarksheetContent />
    </Suspense>
  );
}
