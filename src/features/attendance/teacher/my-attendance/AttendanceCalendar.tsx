'use client';

import React, { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AttendanceRecordItem } from './types';
import { MONTH_NAMES, generateCalendarGrid } from './utils';

interface AttendanceCalendarProps {
  calYear: number;
  calMonth: number;
  todayStr: string;
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onGoToday: () => void;
  calendarRecords: AttendanceRecordItem[];
  className?: string;
}

export function AttendanceCalendar({
  calYear,
  calMonth,
  todayStr,
  selectedDate,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  onGoToday,
  calendarRecords,
  className,
}: AttendanceCalendarProps) {
  const calendarDays = useMemo(() => {
    return generateCalendarGrid(calYear, calMonth, calendarRecords);
  }, [calYear, calMonth, calendarRecords]);

  return (
    <Card className={cn('xl:col-span-4 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-2xs flex flex-col justify-between min-w-0', className)}>
      <div>
        {/* Calendar Controls */}
        <div className="flex items-center justify-between gap-2 pb-3 sm:pb-4 border-b border-slate-100 dark:border-zinc-800">
          <h3 className="text-sm sm:text-base font-bold text-foreground truncate">
            {MONTH_NAMES[calMonth]} {calYear}
          </h3>
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <Button
              variant="outline"
              size="icon"
              onClick={onPrevMonth}
              className="size-8 rounded-full border-slate-200/90 dark:border-zinc-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800"
              aria-label="Previous month"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={onNextMonth}
              className="size-8 rounded-full border-slate-200/90 dark:border-zinc-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800"
              aria-label="Next month"
            >
              <ChevronRight className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onGoToday}
              className="h-8 px-3 rounded-full border-slate-200/90 dark:border-zinc-800 text-xs font-semibold cursor-pointer hover:bg-[#E6F4F1] hover:text-[#0F766E] dark:hover:bg-[#0D9488]/20 dark:hover:text-[#2DD4BF]"
            >
              Today
            </Button>
          </div>
        </div>

        {/* Weekday Header */}
        <div className="grid grid-cols-7 gap-1 pt-3 pb-2 text-center text-[11px] font-semibold text-muted-foreground">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((item, idx) => {
            const isToday = item.dateStr === todayStr;
            const isSelected = item.dateStr === selectedDate;

            return (
              <button
                key={`${item.dateStr}-${idx}`}
                type="button"
                onClick={() => onSelectDate(item.dateStr)}
                className={cn(
                  'h-9 sm:h-10 rounded-xl flex flex-col items-center justify-center relative transition-all cursor-pointer tabular-nums',
                  !item.isCurrentMonth && 'opacity-25 hover:opacity-40',
                  item.isCurrentMonth && 'hover:bg-slate-50 dark:hover:bg-zinc-800/60',
                  isSelected && !isToday && 'ring-2 ring-[#0D9488]/40 bg-[#E6F4F1]/60 dark:bg-[#0D9488]/15'
                )}
              >
                <span
                  className={cn(
                    'text-xs sm:text-sm font-medium',
                    isToday &&
                      'size-7 rounded-full bg-[#0D9488] text-white font-bold flex items-center justify-center shadow-2xs text-xs',
                    !isToday && item.isCurrentMonth && 'text-foreground',
                    !isToday && !item.isCurrentMonth && 'text-muted-foreground'
                  )}
                >
                  {item.dayNumber}
                </span>

                {/* Indicator Dot (Shown for all recorded days, including today) */}
                {item.isCurrentMonth && item.status && (
                  <span
                    className={cn(
                      'size-1.5 sm:size-2 rounded-full mt-0.5 shrink-0 ring-1 ring-white/50 dark:ring-border',
                      item.status === 'present' && 'bg-emerald-500',
                      item.status === 'absent' && 'bg-rose-500',
                      item.status === 'leave' && 'bg-amber-500',
                      item.status === 'holiday' && 'bg-purple-500'
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-muted-foreground mt-3">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-emerald-500" />
          <span>Present</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-rose-500" />
          <span>Absent</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-amber-500" />
          <span>Leave</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-purple-500" />
          <span>Holiday</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#0D9488]" />
          <span>Today</span>
        </div>
      </div>
    </Card>
  );
}
