'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  FileCheck2,
  Info,
  GraduationCap,
  Users,
  BookOpen,
  Award,
  CheckCircle2,
  Loader2,
  Calendar,
  Send,
} from 'lucide-react';
import { ProcessedExam } from '../active/ActiveExamTableRow';
import { apiFetch } from '@/lib/api';
import { toast } from 'sonner';
import { loadExamDefaultSettings } from '../ExamSettingsDialog';

interface ExamPublishResultTabProps {
  exam: ProcessedExam;
  onSuccessPublished: () => void;
}

function getDefaultScheduleValue(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ExamPublishResultTab({ exam, onSuccessPublished }: ExamPublishResultTabProps) {
  const defaults = loadExamDefaultSettings();
  const [publishToStudents, setPublishToStudents] = useState(defaults.publishToStudents);
  const [publishToParents, setPublishToParents] = useState(defaults.publishToParents);
  const existingPublishedAt = (exam.subjects?.[0]?.fullExam as any)?.publishedAt ?? null;
  const existingExpiresAt = (exam.subjects?.[0]?.fullExam as any)?.publishExpiresAt ?? null;
  const [publishTiming, setPublishTiming] = useState<'now' | 'schedule'>('now');
  const [scheduledDateTime, setScheduledDateTime] = useState<string>(getDefaultScheduleValue);
  const [expiryDays, setExpiryDays] = useState<number | null>(defaults.expiryDays);
  const [publishing, setPublishing] = useState(false);
  const [isPublishedState, setIsPublishedState] = useState(exam.isPublished);
  const [publishedAt, setPublishedAt] = useState<string | null>(existingPublishedAt);
  const [expiresAt, setExpiresAt] = useState<string | null>(existingExpiresAt);
  const [showStickyPublish, setShowStickyPublish] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyPublish(!entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Distinct subjects (e.g. 5 subjects) for display
  const distinctSubjects = exam.distinctSubjects || [];
  const totalSubjects = distinctSubjects.length || exam.subjectCount || exam.subjects?.length || 0;

  // Raw subject papers count across all sections (e.g. 10 papers = 5 subjects x 2 sections)
  const rawSubjectCount = exam.subjects?.length || 0;
  const completedSubjects = exam.subjects?.filter((s) => s.status === 'completed').length || 0;
  const allCompleted = completedSubjects === rawSubjectCount && rawSubjectCount > 0;

  // True total unique students across all sections in this exam (e.g. 40, or 41 if Section A=20, B=21)
  const totalStudents = exam.totalStudents || 0;

  // Total marks is computed from distinct subjects (e.g. 5 subjects x 100 = 500)
  const totalMarks = exam.totalMarks || distinctSubjects.reduce((acc, s) => acc + (s.totalMarks || 0), 0) || 0;

  // Total marks entries expected across all student papers
  // Each paper has `s.totalStudents`. Sum of all papers' students = total marks entries expected!
  // E.g., Section A (20 students x 5 papers = 100) + Section B (21 students x 5 papers = 105) = 205 entries (or 200 for 40 students).
  const totalEntriesExpected =
    exam.subjects?.reduce((acc, s) => acc + (s.totalStudents || 0), 0) ||
    (totalStudents * totalSubjects);

  // Actual marks entered across all papers
  const actualEntries = exam.subjects?.reduce((acc, s) => acc + (s.marksEnteredCount || 0), 0) || 0;
  const entriesPercentage =
    totalEntriesExpected > 0 ? Math.round((actualEntries / totalEntriesExpected) * 100) : 0;

  const isFuturePublished = Boolean(publishedAt && new Date(publishedAt).getTime() > Date.now());

  const handlePublishSubmit = async () => {
    if (!allCompleted && !isPublishedState) {
      toast.error('All subjects must be marked as completed before publishing.');
      return;
    }

    if (publishTiming === 'schedule') {
      if (!scheduledDateTime) {
        toast.error('Please select a date and time to schedule publishing.');
        return;
      }
      if (new Date(scheduledDateTime).getTime() <= Date.now()) {
        toast.error('Scheduled date & time must be in the future.');
        return;
      }
    }

    setPublishing(true);
    try {
      const res = await apiFetch('/api/exams/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examIds: exam.rawIds,
          classId: exam.classId,
          examName: exam.name,
          publishToStudents,
          publishToParents,
          expiryDays,
          scheduledAt:
            publishTiming === 'schedule' && scheduledDateTime
              ? new Date(scheduledDateTime).toISOString()
              : null,
        }),
      });

      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setPublishedAt(data?.publishedAt ?? null);
        setExpiresAt(data?.publishExpiresAt ?? null);
        toast.success(
          data?.isScheduled
            ? `Scheduled for ${new Date(data.publishedAt).toLocaleString()}`
            : data?.publishExpiresAt
              ? `Published until ${new Date(data.publishExpiresAt).toLocaleDateString()}`
              : `Results for "${exam.name}" published!`
        );
        setIsPublishedState(true);
        onSuccessPublished();
      } else {
        const err = await res.json();
        toast.error(err.error || 'Failed to publish exam results');
      }
    } catch (e: any) {
      toast.error(e.message || 'Error occurred while publishing results');
    } finally {
      setPublishing(false);
    }
  };

  const publishDisabled = publishing || (!allCompleted && !isPublishedState);

  const renderPublishContent = () => {
    if (publishing) {
      return (
        <>
          <Loader2 className="size-3.5 animate-spin" />
          {publishTiming === 'schedule' ? 'Scheduling...' : 'Publishing...'}
        </>
      );
    }
    if (isPublishedState && isFuturePublished) {
      return (
        <>
          <Calendar className="size-3.5 text-white" />
          Scheduled
        </>
      );
    }
    if (isPublishedState) {
      return (
        <>
          <CheckCircle2 className="size-3.5 text-white" />
          Published
        </>
      );
    }
    if (publishTiming === 'schedule') {
      return (
        <>
          <Calendar className="size-3.5 text-white" />
          Schedule
        </>
      );
    }
    return (
      <>
        <Send className="size-3.5 text-white" />
        Publish
      </>
    );
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Title Header with Publish button */}
      <div
        ref={headerRef}
        className="flex items-center justify-between gap-3 bg-card border border-border/70 rounded-2xl p-3.5 sm:p-5 shadow-2xs"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="size-10 sm:size-11 rounded-xl bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center border border-[#0D9488]/20 shrink-0">
            <FileCheck2 className="size-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-foreground leading-tight truncate">Publish Result</h2>
            <p className="text-[11px] text-muted-foreground truncate sm:hidden">{exam.className} · {totalSubjects} subjects</p>
          </div>
        </div>

        <Button
          size="sm"
          onClick={handlePublishSubmit}
          disabled={publishDisabled}
          className="h-9 bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold rounded-full gap-1.5 shadow-xs px-4 text-xs disabled:opacity-60 cursor-pointer shrink-0"
        >
          {renderPublishContent()}
        </Button>
      </div>

      {/* Info Alert Banner */}
      {!isPublishedState && (
        <div
          className={`p-3.5 sm:p-4 rounded-xl border flex items-start sm:items-center gap-2.5 sm:gap-3 text-xs sm:text-sm ${
            allCompleted
              ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300'
              : 'bg-[#E6F4F1]/80 dark:bg-[#0D9488]/15 border-[#0D9488]/25 dark:border-[#0D9488]/40 text-[#0F766E] dark:text-[#2DD4BF]'
          }`}
        >
          <Info className="size-4 sm:size-5 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            {allCompleted
              ? 'All subjects are marked as completed! You can now finalize and publish results.'
              : 'All subjects must be marked as completed before publishing.'}
          </span>
        </div>
      )}

      {/* 2-Column Cards Grid (Summary first on mobile, Settings left / Summary right on desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {/* Publication Settings Card */}
        <Card className="order-2 md:order-1 p-4 sm:p-6 rounded-2xl bg-card border border-border/70 shadow-sm space-y-5 sm:space-y-6">
          <h3 className="text-sm sm:text-base font-bold text-foreground">Publication Settings</h3>

          {/* Publish To */}
          <div className="space-y-2.5 sm:space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Publish To</p>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-6">
              <label className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm font-semibold text-foreground select-none rounded-xl sm:rounded-none border sm:border-0 border-border/70 px-3 py-2.5 sm:p-0 bg-muted/30 sm:bg-transparent">
                <Checkbox
                  checked={publishToStudents}
                  onCheckedChange={(c) => setPublishToStudents(!!c)}
                  className="rounded-md"
                />
                Students
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm font-semibold text-foreground select-none rounded-xl sm:rounded-none border sm:border-0 border-border/70 px-3 py-2.5 sm:p-0 bg-muted/30 sm:bg-transparent">
                <Checkbox
                  checked={publishToParents}
                  onCheckedChange={(c) => setPublishToParents(!!c)}
                  className="rounded-md"
                />
                Parents
              </label>
            </div>
          </div>

          {/* Visibility Duration */}
          <div className="space-y-2.5 pt-2 border-t border-border/60">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Visibility Duration</p>
            <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-2">
              {[
                { label: '7 Days', value: 7 as number | null },
                { label: '30 Days', value: 30 as number | null },
                { label: 'Never expire', value: null as number | null },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setExpiryDays(opt.value)}
                  className={`px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer text-center whitespace-nowrap ${
                    expiryDays === opt.value
                      ? 'bg-[#E6F4F1] text-[#0F766E] border-[#0D9488]/40 dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]'
                      : 'bg-background text-muted-foreground border-border hover:bg-muted/60'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Publish Date */}
          <div className="space-y-3 pt-2 border-t border-border/60">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Publish Date</p>
            <div className="space-y-2.5">
              <label className="flex items-center gap-2.5 cursor-pointer text-sm font-medium text-foreground select-none">
                <input
                  type="radio"
                  name="publishTiming"
                  checked={publishTiming === 'now'}
                  onChange={() => setPublishTiming('now')}
                  className="size-4 accent-[#0D9488]"
                />
                <span>Publish Now</span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer text-sm font-medium text-foreground select-none">
                <input
                  type="radio"
                  name="publishTiming"
                  checked={publishTiming === 'schedule'}
                  onChange={() => setPublishTiming('schedule')}
                  className="size-4 accent-[#0D9488]"
                />
                <span>Schedule for Later</span>
              </label>

              {publishTiming === 'schedule' && (
                <div className="pt-1 pl-6.5 space-y-1.5">
                  <input
                    type="datetime-local"
                    value={scheduledDateTime}
                    onChange={(e) => setScheduledDateTime(e.target.value)}
                    min={new Date().toISOString().slice(0, 16)}
                    className="h-9.5 w-full max-w-xs rounded-full border border-slate-200 dark:border-zinc-700 bg-background px-3.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-[#0D9488]/40 focus:border-[#0D9488]"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Automatically becomes visible to students &amp; parents at this time.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Result Summary Card */}
        <Card className="order-1 md:order-2 p-4 sm:p-6 rounded-2xl bg-card border border-border/70 shadow-sm space-y-3.5 sm:space-y-4">
          <h3 className="text-sm sm:text-base font-bold text-foreground">Result Summary</h3>

          <div className="space-y-3.5 divide-y divide-border/60 text-sm">
            {/* Class */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <GraduationCap className="size-4 text-muted-foreground" />
                <span>Class</span>
              </div>
              <span className="font-bold text-foreground">{exam.className}</span>
            </div>

            {/* Total Students */}
            <div className="flex items-center justify-between pt-3">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Users className="size-4 text-muted-foreground" />
                <span>Total Students</span>
              </div>
              <span className="font-bold text-foreground tabular-nums">{totalStudents}</span>
            </div>

            {/* Total Subjects */}
            <div className="flex items-center justify-between pt-3">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <BookOpen className="size-4 text-muted-foreground" />
                <span>Total Subjects</span>
              </div>
              <span className="font-bold text-foreground tabular-nums">{totalSubjects}</span>
            </div>

            {/* Total Marks */}
            <div className="flex items-center justify-between pt-3">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Award className="size-4 text-muted-foreground" />
                <span>Total Marks</span>
              </div>
              <span className="font-bold text-foreground tabular-nums">{totalMarks}</span>
            </div>

            {/* Marks Entered */}
            <div className="flex items-center justify-between pt-3">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <CheckCircle2 className="size-4 text-muted-foreground" />
                <span>Marks Entered</span>
              </div>
              <span className="font-bold text-foreground tabular-nums">
                {allCompleted ? '100%' : `${entriesPercentage}%`}{' '}
                <span className="text-muted-foreground font-normal text-xs">
                  ({allCompleted ? totalEntriesExpected : actualEntries}/{totalEntriesExpected})
                </span>
              </span>
            </div>

            {/* Scheduled / Published On */}
            {isPublishedState && publishedAt && (
              <div className="flex items-center justify-between pt-3">
                <div className="flex items-center gap-2.5 text-muted-foreground">
                  <Calendar className="size-4 text-muted-foreground" />
                  <span>{isFuturePublished ? 'Scheduled For' : 'Published On'}</span>
                </div>
                <span className="font-semibold text-foreground tabular-nums text-xs">
                  {new Date(publishedAt).toLocaleString()}
                </span>
              </div>
            )}

            {/* Visible Until */}
            {isPublishedState && (
              <div className="flex items-center justify-between pt-3">
                <div className="flex items-center gap-2.5 text-muted-foreground">
                  <Calendar className="size-4 text-muted-foreground" />
                  <span>Visible Until</span>
                </div>
                <span className="font-semibold text-foreground tabular-nums text-xs">
                  {expiresAt ? new Date(expiresAt).toLocaleDateString() : 'Never expires'}
                </span>
              </div>
            )}

            {/* Status */}
            <div className="flex items-center justify-between pt-3">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Calendar className="size-4 text-muted-foreground" />
                <span>Status</span>
              </div>
              <div>
                {isPublishedState ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    Published
                  </span>
                ) : allCompleted ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    Ready to Publish
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    Incomplete Evaluation
                  </span>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Sticky Bottom Publish Bar when scrolled down */}
      {showStickyPublish && (
        <div className="sticky bottom-3 z-30 pt-1">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md p-2.5 sm:px-4 sm:py-3 shadow-lg">
            <div className="min-w-0 hidden sm:block">
              <p className="text-xs font-bold text-foreground truncate">{exam.name}</p>
              <p className="text-[11px] text-muted-foreground truncate">
                {exam.className} · {allCompleted ? 'Ready to publish' : 'Incomplete evaluation'}
              </p>
            </div>
            <Button
              size="sm"
              onClick={handlePublishSubmit}
              disabled={publishDisabled}
              className="w-full sm:w-auto h-10 bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold rounded-full gap-1.5 shadow-sm px-6 text-xs disabled:opacity-60 cursor-pointer shrink-0"
            >
              {renderPublishContent()}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
