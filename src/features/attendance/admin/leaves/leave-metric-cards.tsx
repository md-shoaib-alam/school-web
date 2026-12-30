'use client';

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
          valueClass: 'text-foreground',
        },
        {
          title: 'Approved',
          value: approved,
          valueClass: 'text-emerald-600 dark:text-emerald-400',
        },
        {
          title: 'Pending',
          value: pending,
          valueClass: 'text-amber-600 dark:text-amber-400',
        },
        {
          title: 'Rejected',
          value: rejected,
          valueClass: 'text-rose-600 dark:text-rose-400',
        },
      ].map((card) => (
        <div
          key={card.title}
          className="shrink-0 min-w-[130px] sm:min-w-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3.5 shadow-2xs flex flex-col justify-between"
        >
          <span className="text-xs font-medium text-muted-foreground truncate">
            {card.title}
          </span>
          <span className={`mt-1.5 text-xl sm:text-2xl font-bold tracking-tight tabular-nums ${card.valueClass}`}>
            {card.value}
          </span>
        </div>
      ))}
    </div>
  );
}
