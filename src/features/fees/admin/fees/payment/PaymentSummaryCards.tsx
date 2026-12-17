import { Check, Clock, IndianRupee } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export const money = (value: number) => "₹" + value.toLocaleString("en-IN");

export function PaymentSummaryCards({
  totals,
  loading = false,
}: {
  totals?: { billed: number; paid: number; due: number };
  loading?: boolean;
}) {
  return (
    <div
      className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[740px]:grid min-[740px]:grid-cols-3 min-[740px]:gap-4 min-[740px]:overflow-visible min-[740px]:pb-0"
      aria-busy={loading || undefined}
    >
      {([
        ["Total billed", totals?.billed, IndianRupee],
        ["Collected", totals?.paid, Check],
        ["Outstanding", totals?.due, Clock],
      ] as const).map(([label, value, Icon]) => (
        <div
          key={label}
          className="flex min-w-[195px] shrink-0 snap-start items-center gap-3 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-3.5 min-[740px]:min-w-0 sm:p-4 shadow-2xs"
        >
          {loading ? (
            <>
              <Skeleton className="size-9 sm:size-10 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-5 sm:h-6 w-24" />
              </div>
            </>
          ) : (
            <>
              <span className="grid size-9 sm:size-10 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
                <Icon className="size-4 sm:size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] sm:text-xs font-medium text-muted-foreground">{label}</p>
                <p className="mt-0.5 text-base sm:text-xl font-bold tracking-tight tabular-nums break-words">
                  {value === undefined ? "—" : money(value)}
                </p>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
