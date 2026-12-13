'use client';

import { Button } from '@/components/ui/button';
import { Calendar, Plus } from 'lucide-react';

interface LeaveManagementHeroProps {
  roleLabel: string;
  onNewLeaveRequest: () => void;
}

export function LeaveManagementHero({ roleLabel, onNewLeaveRequest }: LeaveManagementHeroProps) {
  return (
    <div className="rounded-2xl p-4 sm:px-5 sm:py-4 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5">
      <div className="flex items-center gap-3 min-w-0">
        <div className="size-10 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
          <Calendar className="size-4.5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground leading-tight">
            Leave Management
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5 truncate">
            Review and manage leave requests from {roleLabel}
          </p>
        </div>
      </div>

      <Button
        onClick={onNewLeaveRequest}
        className="w-full sm:w-auto h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 text-xs font-semibold shadow-2xs gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
      >
        <Plus className="size-3.5" strokeWidth={2.5} />
        <span>New Leave Request</span>
      </Button>
    </div>
  );
}
