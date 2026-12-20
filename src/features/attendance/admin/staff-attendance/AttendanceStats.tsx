'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export type StaffStatusFilter = 'all' | 'present' | 'absent';

interface AttendanceStatsProps {
  total: number;
  present: number;
  absent: number;
  activeFilter?: StaffStatusFilter;
  onFilterChange?: (filter: StaffStatusFilter) => void;
}

export function AttendanceStats({
  total,
  present,
  absent,
  activeFilter = 'all',
  onFilterChange,
}: AttendanceStatsProps) {
  const interactive = Boolean(onFilterChange);

  return (
    <div className="sticky -top-2.5 sm:-top-4 lg:-top-6 z-20 bg-background/95 backdrop-blur-md py-2 -mx-2.5 px-2.5 sm:-mx-4 sm:px-4 lg:-mx-6 lg:px-6 grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
      <button
        type="button"
        onClick={() => onFilterChange?.('all')}
        className={cn(
          'inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-full border px-2 sm:px-3 py-1 text-[11px] sm:text-[12px] transition-all select-none whitespace-nowrap',
          interactive && 'cursor-pointer',
          activeFilter === 'all'
            ? 'border-[#0D9488] bg-[#E6F4F1] dark:bg-teal-950/40 dark:border-teal-500 font-semibold text-[#0D9488] dark:text-teal-200'
            : 'border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/60',
        )}
      >
        <span>Total</span>
        <span
          className={cn(
            'rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums',
            activeFilter === 'all'
              ? 'bg-[#0D9488] text-white'
              : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400',
          )}
        >
          {total}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onFilterChange?.(activeFilter === 'present' ? 'all' : 'present')}
        className={cn(
          'inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-full border px-2 sm:px-3 py-1 text-[11px] sm:text-[12px] transition-all select-none whitespace-nowrap',
          interactive && 'cursor-pointer',
          activeFilter === 'present'
            ? 'border-[#0D9488] bg-[#E6F4F1] dark:bg-teal-950/40 dark:border-teal-500 font-semibold text-[#0D9488] dark:text-teal-200'
            : 'border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/60',
        )}
      >
        <span className="size-1.5 rounded-full bg-emerald-500 inline-block shrink-0" />
        <span>Present</span>
        <span
          className={cn(
            'rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums',
            activeFilter === 'present'
              ? 'bg-[#0D9488] text-white'
              : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300',
          )}
        >
          {present}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onFilterChange?.(activeFilter === 'absent' ? 'all' : 'absent')}
        className={cn(
          'inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-full border px-2 sm:px-3 py-1 text-[11px] sm:text-[12px] transition-all select-none whitespace-nowrap',
          interactive && 'cursor-pointer',
          activeFilter === 'absent'
            ? 'border-[#0D9488] bg-[#E6F4F1] dark:bg-teal-950/40 dark:border-teal-500 font-semibold text-[#0D9488] dark:text-teal-200'
            : 'border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/60',
        )}
      >
        <span className="size-1.5 rounded-full bg-rose-500 inline-block" />
        <span>Absent</span>
        <span
          className={cn(
            'rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums',
            activeFilter === 'absent'
              ? 'bg-[#0D9488] text-white'
              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300',
          )}
        >
          {absent}
        </span>
      </button>
    </div>
  );
}
