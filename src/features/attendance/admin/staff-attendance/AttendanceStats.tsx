'use client';

import React, { useLayoutEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { usePillSlider } from '@/lib/pill-slider';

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
  const boxRef = useRef<HTMLDivElement>(null);
  const activePillRef = useRef<HTMLDivElement>(null);
  const prevFilterRef = useRef(activeFilter);
  const place = usePillSlider(boxRef);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || (box.offsetWidth === 0 && box.offsetHeight === 0)) return;
    const activeEl = box.querySelector<HTMLElement>("[data-nav][data-active='true']");
    const filterChanged = prevFilterRef.current !== activeFilter;
    prevFilterRef.current = activeFilter;
    place(activePillRef.current, activeEl, !filterChanged);
  }, [activeFilter, total, present, absent, place]);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      if (box.offsetWidth === 0 && box.offsetHeight === 0) return;
      place(
        activePillRef.current,
        box.querySelector<HTMLElement>("[data-nav][data-active='true']"),
        true
      );
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [place]);

  return (
    <div className="sticky -top-2.5 sm:-top-4 lg:-top-6 z-20 bg-background/95 backdrop-blur-md py-2 -mx-2.5 px-2.5 sm:-mx-4 sm:px-4 lg:-mx-6 lg:px-6">
      <div
        ref={boxRef}
        className="relative grid grid-cols-3 gap-1.5 sm:inline-flex sm:flex-wrap sm:items-center sm:gap-2"
      >
        <div
          ref={activePillRef}
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute left-0 top-0 z-0 rounded-full border opacity-0 will-change-transform transition-colors duration-200 delay-150',
            activeFilter === 'present'
              ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/60 dark:border-emerald-500/50'
              : activeFilter === 'absent'
                ? 'border-rose-500/60 bg-rose-50 dark:bg-rose-950/60 dark:border-rose-500/50'
                : 'border-brand/60 bg-brand/10 dark:bg-brand/25 dark:border-blue-400/50',
          )}
        />

        <button
          type="button"
          data-nav=""
          data-active={activeFilter === 'all' ? 'true' : undefined}
          aria-pressed={activeFilter === 'all'}
          onClick={() => onFilterChange?.('all')}
          className={cn(
            'relative z-10 inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-full border px-2 sm:px-3 py-1 text-[11px] sm:text-[12px] transition-colors select-none whitespace-nowrap',
            interactive && 'cursor-pointer',
            activeFilter === 'all'
              ? 'border-transparent bg-transparent font-semibold text-brand dark:text-blue-300'
              : 'border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/60',
          )}
        >
          <span>Total</span>
          <span
            className={cn(
              'rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums transition-colors',
              activeFilter === 'all'
                ? 'bg-brand text-white'
                : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400',
            )}
          >
            {total}
          </span>
        </button>

        <button
          type="button"
          data-nav=""
          data-active={activeFilter === 'present' ? 'true' : undefined}
          aria-pressed={activeFilter === 'present'}
          onClick={() => onFilterChange?.(activeFilter === 'present' ? 'all' : 'present')}
          className={cn(
            'relative z-10 inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-full border px-2 sm:px-3 py-1 text-[11px] sm:text-[12px] transition-colors select-none whitespace-nowrap',
            interactive && 'cursor-pointer',
            activeFilter === 'present'
              ? 'border-transparent bg-transparent font-semibold text-emerald-700 dark:text-emerald-300'
              : 'border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/60',
          )}
        >
          <span className="size-1.5 rounded-full bg-emerald-500 inline-block shrink-0" />
          <span>Present</span>
          <span
            className={cn(
              'rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums transition-colors',
              activeFilter === 'present'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300',
            )}
          >
            {present}
          </span>
        </button>

        <button
          type="button"
          data-nav=""
          data-active={activeFilter === 'absent' ? 'true' : undefined}
          aria-pressed={activeFilter === 'absent'}
          onClick={() => onFilterChange?.(activeFilter === 'absent' ? 'all' : 'absent')}
          className={cn(
            'relative z-10 inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-full border px-2 sm:px-3 py-1 text-[11px] sm:text-[12px] transition-colors select-none whitespace-nowrap',
            interactive && 'cursor-pointer',
            activeFilter === 'absent'
              ? 'border-transparent bg-transparent font-semibold text-rose-600 dark:text-rose-300'
              : 'border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/60',
          )}
        >
          <span className="size-1.5 rounded-full bg-rose-500 inline-block shrink-0" />
          <span>Absent</span>
          <span
            className={cn(
              'rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums transition-colors',
              activeFilter === 'absent'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300',
            )}
          >
            {absent}
          </span>
        </button>
      </div>
    </div>
  );
}
