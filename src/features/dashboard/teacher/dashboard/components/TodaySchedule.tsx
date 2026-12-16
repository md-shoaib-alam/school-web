'use client';

import React from 'react';
import { Clock, Calendar, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface TodayScheduleProps {
  schedule: any[];
  formatTime: (time: string) => string;
  onNavigate?: (screen: string) => void;
}

export function TodaySchedule({
  schedule,
  formatTime,
  onNavigate,
}: TodayScheduleProps) {
  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-2xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-zinc-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] border border-[#0D9488]/20 flex items-center justify-center shrink-0">
            <Clock className="size-4" />
          </div>
          <h2 className="text-sm sm:text-base font-bold text-foreground truncate">
            Today&apos;s Schedule
          </h2>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] border border-[#0D9488]/20 shrink-0 tabular-nums">
            {schedule.length} {schedule.length === 1 ? 'class' : 'classes'}
          </span>
        </div>

        {/* Desktop Button / Mobile Arrow */}
        <div className="shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate?.('timetable')}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border-slate-200/90 dark:border-zinc-800 text-xs font-semibold text-foreground hover:bg-slate-50 dark:hover:bg-zinc-800 h-8 px-3 cursor-pointer shadow-2xs"
          >
            <Calendar className="size-3.5 text-[#0D9488] dark:text-[#2DD4BF]" />
            <span>View Timetable</span>
          </Button>

          <button
            type="button"
            onClick={() => onNavigate?.('timetable')}
            className="sm:hidden size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] border border-[#0D9488]/20 flex items-center justify-center hover:bg-[#D1EDE7] transition-colors cursor-pointer"
            aria-label="View Timetable"
          >
            <ArrowRight className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 flex flex-col justify-center py-4 sm:py-5">
        {schedule.length === 0 ? (
          <div className="text-center flex flex-col items-center justify-center py-2">
            <img
              src="/assets/admin/timetable.avif"
              alt="No timetable"
              className="w-24 sm:w-28 h-20 sm:h-24 object-contain mb-2 select-none pointer-events-none"
            />
            <p className="text-sm font-semibold text-foreground">
              No classes scheduled for today
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Enjoy your day off!
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {schedule.map((entry, index) => (
              <div
                key={entry.id || index}
                className="flex items-center justify-between gap-2.5 p-2.5 sm:p-3 rounded-xl bg-slate-50/80 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800 hover:border-[#0D9488]/30 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="text-center min-w-[64px] py-1 px-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-700/80 shadow-2xs shrink-0 tabular-nums">
                    <p className="text-[11px] font-bold text-[#0D9488] dark:text-[#2DD4BF]">
                      {formatTime(entry.startTime)}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {formatTime(entry.endTime)}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {entry.subjectName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {entry.className}
                    </p>
                  </div>
                </div>

                <Badge
                  variant="outline"
                  className="text-[11px] font-semibold border-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] bg-[#E6F4F1] dark:bg-[#0D9488]/20 rounded-full px-2.5 py-0.5 shrink-0"
                >
                  Period {index + 1}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
