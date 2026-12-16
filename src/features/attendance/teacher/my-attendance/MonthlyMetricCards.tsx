'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import {
  CalendarCheck,
  XCircle,
  Clock,
  CalendarDays,
  Star,
  CalendarRange,
} from 'lucide-react';
import { AttendanceMetrics } from './types';
import { MONTH_NAMES } from './utils';
import { cn } from '@/lib/utils';

interface MonthlyMetricCardsProps {
  metrics: AttendanceMetrics;
  currentRealMonth: number;
  currentRealYear: number;
  className?: string;
}

export function MonthlyMetricCards({
  metrics,
  className,
}: MonthlyMetricCardsProps) {
  const cards = [
    {
      title: 'Present',
      value: metrics.present,
      rate: `${metrics.presentRate}%`,
      icon: <CalendarCheck className="size-3.5 sm:size-4" />,
      iconBox: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
      ratePill: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300',
    },
    {
      title: 'Absent',
      value: metrics.absent,
      rate: `${metrics.absentRate}%`,
      icon: <XCircle className="size-3.5 sm:size-4" />,
      iconBox: 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400',
      ratePill: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300',
    },
    {
      title: 'Leave',
      value: metrics.leave,
      rate: `${metrics.leaveRate}%`,
      icon: <Clock className="size-3.5 sm:size-4" />,
      iconBox: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
      ratePill: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300',
    },
    {
      title: 'Holiday',
      value: metrics.holiday,
      rate: `${metrics.holidayRate}%`,
      icon: <CalendarDays className="size-3.5 sm:size-4" />,
      iconBox: 'bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400',
      ratePill: 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300',
    },
    {
      title: 'Total Days',
      value: metrics.total,
      rate: '100%',
      icon: <Star className="size-3.5 sm:size-4" />,
      iconBox: 'bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300',
      ratePill: 'bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0F766E] dark:text-teal-300',
    },
  ];

  return (
    <div className={cn(className)}>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
        {cards.map((card, idx) => {
          const isLast = idx === cards.length - 1;
          return (
            <div
              key={card.title}
              className={cn(
                'rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 sm:p-4 shadow-2xs hover:shadow-sm hover:border-[#0D9488]/30 transition-all',
                isLast
                  ? 'col-span-2 sm:col-span-1 flex items-center justify-between sm:flex-col sm:items-stretch sm:justify-between'
                  : 'flex flex-col justify-between'
              )}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className={`size-7 sm:size-8 rounded-full flex items-center justify-center shrink-0 ${card.iconBox}`}>
                  {card.icon}
                </div>
                <span className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">
                  {card.title}
                </span>
              </div>

              <div className={cn(isLast ? 'sm:mt-3 sm:pl-0.5' : 'mt-2.5 sm:mt-3 pl-0.5')}>
                <span className="text-xl sm:text-2xl font-bold text-foreground tracking-tight tabular-nums">
                  {card.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
