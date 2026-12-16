'use client';

import { Check, X, Calendar, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatToDdMmYyyy } from '@/lib/date';
import { CreatedExamSummary } from './wizardTypes';

interface SuccessModalProps {
  summary: CreatedExamSummary;
  onSuccess: () => void;
}

export function SuccessModal({ summary, onSuccess }: SuccessModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in-50 duration-200">
      <div className="bg-card border  rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-center space-y-6 animate-in zoom-in-95 duration-200">
        {/* Close X Button */}
        <button
          type="button"
          onClick={onSuccess}
          className="absolute top-4 right-4 size-8 rounded-full bg-muted hover:bg-muted dark:hover:bg-zinc-700 text-muted-foreground hover:text-muted-foreground flex items-center justify-center transition-colors"
        >
          <X className="size-4" />
        </button>

        {/* Success Checkmark Icon */}
        <div className="mx-auto flex items-center justify-center pt-1">
          <div className="size-16 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center ring-8 ring-[#E6F4F1]/50 dark:ring-[#0D9488]/10">
            <Check className="size-8 stroke-[2.75]" />
          </div>
        </div>

        {/* Heading & Subtitle */}
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-foreground tracking-tight">
            {summary.isEdit ? 'Exam Updated Successfully!' : 'Exam Created Successfully!'}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
            <span className="font-semibold text-foreground">{summary.examName}</span> has been{' '}
            {summary.isEdit ? 'updated' : 'created'} for{' '}
            <span className="font-semibold text-foreground">{summary.className}</span> with{' '}
            <span className="font-semibold text-foreground">{summary.totalSubjects} subjects</span>.
          </p>
        </div>

        {/* Info Badges Card */}
        <div className="grid grid-cols-3 gap-2.5 bg-slate-50/80 dark:bg-zinc-900/70 p-3.5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 text-left">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1 text-[#0D9488] dark:text-[#2DD4BF]">
              <Calendar className="size-3 shrink-0" />
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap">Start Date</span>
            </div>
            <p className="text-xs font-bold text-foreground tabular-nums truncate">
              {formatToDdMmYyyy(summary.startDate)}
            </p>
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1 text-[#0D9488] dark:text-[#2DD4BF]">
              <Calendar className="size-3 shrink-0" />
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap">End Date</span>
            </div>
            <p className="text-xs font-bold text-foreground tabular-nums truncate">
              {formatToDdMmYyyy(summary.endDate)}
            </p>
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1 text-[#0D9488] dark:text-[#2DD4BF]">
              <BookOpen className="size-3 shrink-0" />
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap">Subjects</span>
            </div>
            <p className="text-xs font-bold text-foreground tabular-nums">
              {summary.totalSubjects}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 pt-1">
          <Button
            variant="outline"
            onClick={onSuccess}
            className="flex-1 h-10 rounded-full text-xs sm:text-sm font-medium text-foreground hover:bg-muted cursor-pointer"
          >
            View Details
          </Button>
          <Button
            onClick={onSuccess}
            className="flex-1 h-10 rounded-full text-xs sm:text-sm font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-md shadow-[#0D9488]/20 cursor-pointer"
          >
            Go to Exams
          </Button>
        </div>
      </div>
    </div>
  );
}
