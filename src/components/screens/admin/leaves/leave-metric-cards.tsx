'use client';

import { Users, Clock, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';

interface LeaveMetricCardsProps {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
}

export function LeaveMetricCards({ total, approved, pending, rejected }: LeaveMetricCardsProps) {
  return (
    <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-3.5">
      {[
        {
          title: 'Total Requests',
          value: total,
          icon: <Users className="size-3.5 sm:size-4" />,
          iconBox: 'bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300',
          arrowBg: 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400',
        },
        {
          title: 'Approved',
          value: approved,
          icon: <CheckCircle2 className="size-3.5 sm:size-4" />,
          iconBox: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
          arrowBg: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
        },
        {
          title: 'Pending',
          value: pending,
          icon: <Clock className="size-3.5 sm:size-4" />,
          iconBox: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
          arrowBg: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
        },
        {
          title: 'Rejected',
          value: rejected,
          icon: <XCircle className="size-3.5 sm:size-4" />,
          iconBox: 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400',
          arrowBg: 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400',
        },
      ].map((card) => (
        <div
          key={card.title}
          className="shrink-0 min-w-[140px] sm:min-w-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 sm:p-4 shadow-2xs hover:shadow-sm transition-shadow group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <div className={`size-7 sm:size-8 rounded-full flex items-center justify-center shrink-0 ${card.iconBox}`}>
                {card.icon}
              </div>
              <span className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">
                {card.title}
              </span>
            </div>

            <div className={`hidden sm:flex size-6 rounded-full items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5 ${card.arrowBg}`}>
              <ArrowRight className="size-3" />
            </div>
          </div>

          <div className="mt-2 sm:mt-3 pl-0.5">
            <span className="text-lg sm:text-2xl font-bold text-foreground tracking-tight tabular-nums">
              {card.value}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
