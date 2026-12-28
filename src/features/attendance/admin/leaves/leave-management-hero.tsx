'use client';

import { Button } from '@/components/ui/button';
import { Calendar, Plus } from 'lucide-react';

interface LeaveManagementHeroProps {
  roleLabel: string;
  onNewLeaveRequest: () => void;
}

export function LeaveManagementHero({ roleLabel: _roleLabel, onNewLeaveRequest }: LeaveManagementHeroProps) {
  return (
    <div className="flex items-center justify-between gap-2.5 sm:gap-3.5">
      <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
        <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
          <Calendar className="size-3.5" />
        </span>
        <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
          Leave Management
        </h1>
      </div>

      <Button
        onClick={onNewLeaveRequest}
        className="h-9 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-3.5 sm:px-4 text-xs font-semibold shadow-2xs gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
      >
        <Plus className="size-3.5" strokeWidth={2.5} />
        <span className="sm:hidden">New</span>
        <span className="hidden sm:inline">New Leave Request</span>
      </Button>
    </div>
  );
}
