import { Check, Clock, IndianRupee } from "lucide-react";

export const money = (value: number) => "₹" + value.toLocaleString("en-IN");

export function PaymentSummaryCards({ totals }: { totals?: { billed: number; paid: number; due: number } }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      {([
        ["Total billed", totals?.billed, IndianRupee],
        ["Collected", totals?.paid, Check],
        ["Outstanding", totals?.due, Clock],
      ] as const).map(([label, value, Icon]) => (
        <div
          key={label}
          className="flex items-center gap-3 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-3.5 sm:p-4 shadow-2xs first:col-span-2 sm:first:col-span-1"
        >
          <span className="grid size-9 sm:size-10 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
            <Icon className="size-4 sm:size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-0.5 text-lg sm:text-xl font-bold tracking-tight tabular-nums truncate">
              {value === undefined ? "—" : money(value)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
