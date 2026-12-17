'use client';

import { CheckCircle2, ArrowLeft, Loader2, Sparkles, Layers, Calendar, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatToDdMmYyyy } from '@/lib/date';
import { ClassOption } from '../types';
import { BulkSubjectRow } from './wizardTypes';

interface Step4ReviewProps {
  examName: string;
  selectedClasses: ClassOption[];
  selectedGrade: string;
  academicYear: string;
  startDate: string;
  endDate: string;
  currentBulkRows: BulkSubjectRow[];
  submitting: boolean;
  onBack: () => void;
  onCancel: () => void;
  onSubmit: () => void;
  isEdit?: boolean;
}

export function Step4Review({
  examName,
  selectedClasses,
  selectedGrade,
  academicYear,
  startDate,
  endDate,
  currentBulkRows,
  submitting,
  onBack,
  onCancel,
  onSubmit,
  isEdit = false,
}: Step4ReviewProps) {
  const chosenUniversalRows = currentBulkRows.filter((r) => r.selected);
  const totalPapersCount = chosenUniversalRows.length * selectedClasses.length;

  const rawName = selectedClasses[0]?.name || selectedGrade || 'Class 1';
  const cleanName = rawName.toLowerCase().startsWith('class')
    ? rawName
    : `Class ${rawName.replace(/^grade\s*/i, '')}`;
  const sectionsList = selectedClasses.map((c) => c.section).filter(Boolean);
  const sectionsDisplay = sectionsList.length > 0 ? sectionsList.join(', ') : 'All';

  // Distinct color palettes for the colorful icon badges matching the mobile mockup
  const subjectColors = [
    { bg: 'bg-purple-100 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400' },
    { bg: 'bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]' },
    { bg: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400' },
    { bg: 'bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]' },
    { bg: 'bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400' },
    { bg: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-950/40 dark:text-cyan-400' },
  ];

  return (
    <div className="bg-card border  rounded-2xl p-4 sm:p-8 shadow-xs space-y-5 sm:space-y-6">
      {/* Step Header */}
      <div className="flex items-center gap-2.5 pb-3 border-b ">
        <div className="size-8 sm:size-9 rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF] font-bold flex items-center justify-center text-sm shrink-0">
          4
        </div>
        <h2 className="text-sm sm:text-base font-bold text-foreground leading-tight">Review &amp; Create Exam</h2>
      </div>

      {/* Summary Box */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 p-3 sm:p-3.5">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Exam Name</p>
          <p className="text-sm font-bold text-foreground mt-1 truncate">{examName || '-'}</p>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 p-3 sm:p-3.5">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Class</p>
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            <span className="text-sm font-bold text-foreground">{cleanName}</span>
            {sectionsDisplay && (
              <span className="inline-flex items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] px-2 py-0.5 text-[10.5px] font-semibold">
                {sectionsDisplay}
              </span>
            )}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 p-3 sm:p-3.5">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Academic Year</p>
          <p className="text-sm font-bold text-foreground mt-1 tabular-nums">{academicYear}</p>
        </div>
        <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 p-3 sm:p-3.5">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Duration</p>
          <p className="text-xs sm:text-sm font-bold text-foreground mt-1 tabular-nums">
            {formatToDdMmYyyy(startDate)} – {formatToDdMmYyyy(endDate)}
          </p>
        </div>
      </div>

      {/* Summary of Papers */}
      <div className="space-y-2.5">
        <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground px-0.5">
          EXAM PAPERS TO SCHEDULE ({totalPapersCount} TOTAL ACROSS {selectedClasses.length} CLASS{selectedClasses.length > 1 ? 'ES' : ''})
        </h4>

        {/* Desktop View: Keep clean original desktop list */}
        <div className="hidden sm:block divide-y divide-border border  rounded-xl overflow-hidden">
          {chosenUniversalRows.map((row) => (
            <div key={row.key} className="p-3.5 flex items-center justify-between bg-card text-xs">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="size-4 text-emerald-500" />
                <div>
                  <span className="font-semibold text-foreground">{row.subjectName}</span>
                  <span className="text-muted-foreground ml-2">({row.totalMarks} Marks)</span>
                </div>
              </div>
              <div className="flex items-center gap-4 text-muted-foreground font-medium">
                <span>{formatToDdMmYyyy(row.date)}</span>
                <span>
                  {row.startTime} - {row.endTime}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile View: Exact match with screenshot (media_1790172340907.png) */}
        <div className="sm:hidden border  rounded-2xl overflow-hidden divide-y divide-border bg-card shadow-2xs">
          {chosenUniversalRows.map((row, idx) => {
            const colorScheme = subjectColors[idx % subjectColors.length];
            return (
              <div key={row.key} className="p-3.5 flex items-center justify-between gap-3">
                {/* Left side: Colorful layered icon + Name + Marks */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`size-10 rounded-2xl ${colorScheme.bg} flex items-center justify-center shrink-0`}>
                    <Layers className="size-5 stroke-[2.2]" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-foreground truncate leading-tight">
                      {row.subjectName}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      ({row.totalMarks} Marks)
                    </p>
                  </div>
                </div>

                {/* Right side: Calendar date + Clock time stack */}
                <div className="flex flex-col items-end gap-1 shrink-0 text-muted-foreground text-xs font-medium">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-muted-foreground" />
                    <span className="text-[11px]">{formatToDdMmYyyy(row.date)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="size-3.5 text-muted-foreground" />
                    <span className="text-[11px]">{row.startTime} - {row.endTime}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-3 pt-4 border-t ">
        {/* Back Button */}
        <Button
          variant="outline"
          onClick={onBack}
          disabled={submitting}
          className="h-10 px-4 sm:px-5 rounded-full gap-2 shrink-0 bg-card hover:bg-muted font-medium text-foreground whitespace-nowrap"
        >
          <ArrowLeft className="size-4 shrink-0" />
          <span>Back</span>
        </Button>

        <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end min-w-0">
          {/* Cancel button: Desktop only */}
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={submitting}
            className="hidden sm:inline-flex h-10 px-5 rounded-full"
          >
            Cancel
          </Button>

          {/* Submit button */}
          <Button
            onClick={onSubmit}
            disabled={submitting}
            className="flex-1 sm:flex-initial bg-[#0D9488] hover:bg-[#0F766E] text-white h-10 px-4 sm:px-7 rounded-full font-semibold gap-2 shadow-md shadow-[#0D9488]/20 justify-center whitespace-nowrap cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin shrink-0" />
                <span>{isEdit ? 'Updating...' : 'Creating...'}</span>
              </>
            ) : (
              <>
                <Sparkles className="size-4 fill-white/20 shrink-0" />
                <span className="sm:hidden">{isEdit ? 'Save' : 'Create Exam'}</span>
                <span className="hidden sm:inline">{isEdit ? 'Save Changes' : 'Create Exam Schedule'}</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
