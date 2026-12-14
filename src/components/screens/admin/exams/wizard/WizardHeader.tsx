'use client';

import { ArrowLeft, FileText, Check } from 'lucide-react';

interface WizardHeaderProps {
  currentStep: number;
  onCancel: () => void;
  onStepClick: (stepNumber: number) => void;
  isEdit?: boolean;
}

export function WizardHeader({ currentStep, onCancel, onStepClick, isEdit = false }: WizardHeaderProps) {
  const steps = [
    { number: 1, title: 'Basic Details', subtitle: 'Exam information' },
    { number: 2, title: 'Select Subjects', subtitle: 'Choose subjects' },
    { number: 3, title: 'Assign Teachers', subtitle: 'Review or modify' },
    { number: 4, title: isEdit ? 'Review & Update' : 'Review & Create', subtitle: isEdit ? 'Confirm and update' : 'Confirm and create' },
  ];
  return (
    <div className="space-y-4">
      {/* Unified Pill Header */}
      <div className="flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer group shrink-0"
        >
          <ArrowLeft className="size-3.5 text-[#0D9488] transition-transform group-hover:-translate-x-0.5" />
          <span>Back</span>
        </button>

        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
            <FileText className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-100 whitespace-nowrap">
            {isEdit ? 'Edit Exam' : 'Create Exam'}
          </h1>
        </div>
      </div>

      {/* Stepper Progress Bar: Desktop */}
      <div className="hidden sm:grid grid-cols-4 gap-2 p-1.5 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        {steps.map((s) => {
          const isCompleted = currentStep > s.number;
          const isCurrent = currentStep === s.number;
          return (
            <button
              key={s.number}
              type="button"
              disabled={!isCompleted}
              onClick={() => {
                if (isCompleted) onStepClick(s.number);
              }}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all min-w-0 ${
                isCurrent
                  ? 'bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF]'
                  : isCompleted
                  ? 'hover:bg-slate-50 dark:hover:bg-zinc-800/60 text-foreground cursor-pointer'
                  : 'text-muted-foreground opacity-75 cursor-default'
              }`}
            >
              <span
                className={`size-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                  isCurrent || isCompleted
                    ? 'bg-[#0D9488] text-white'
                    : 'bg-slate-100 dark:bg-zinc-800 text-muted-foreground border border-slate-200 dark:border-zinc-700'
                }`}
              >
                {isCompleted ? <Check className="size-3.5 stroke-[2.5]" /> : s.number}
              </span>
              <span className="text-xs font-semibold truncate">{s.title}</span>
            </button>
          );
        })}
      </div>

      {/* Mobile Stepper */}
      <div className="sm:hidden py-2 px-1">
        <div className="flex items-center justify-between max-w-md mx-auto relative">
          {steps.map((s, idx) => {
            const isCompleted = currentStep > s.number;
            const isCurrent = currentStep === s.number;
            const label = s.number === 1 ? 'Basic Details' : s.number === 2 ? 'Subjects' : s.number === 3 ? 'Teachers' : 'Review';
            return (
              <div key={s.number} className="flex items-center flex-1 last:flex-initial">
                <div className="flex flex-col items-center gap-1.5 w-14 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (s.number < currentStep) onStepClick(s.number);
                    }}
                    className={`size-8.5 rounded-full font-semibold text-xs flex items-center justify-center transition-all ${
                      isCurrent
                        ? 'bg-[#0D9488] text-white shadow-md shadow-[#0D9488]/20 ring-4 ring-[#E6F4F1] dark:ring-[#0D9488]/25'
                        : isCompleted
                        ? 'bg-[#0D9488] text-white hover:bg-[#0F766E] cursor-pointer'
                        : 'bg-slate-100 dark:bg-zinc-800 text-muted-foreground border border-slate-200 dark:border-zinc-700'
                    }`}
                  >
                    {isCompleted ? <Check className="size-4 stroke-[2.5]" /> : s.number}
                  </button>
                  <span className={`text-[11px] font-medium text-center leading-tight whitespace-nowrap ${
                    isCurrent ? 'text-[#0D9488] dark:text-[#2DD4BF] font-semibold' : 'text-muted-foreground'
                  }`}>
                    {label}
                  </span>
                </div>
                {idx < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 -mt-4.5 ${isCompleted ? 'bg-[#0D9488]' : 'bg-slate-200 dark:bg-zinc-800'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
