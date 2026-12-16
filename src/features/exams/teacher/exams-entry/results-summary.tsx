import { Card, CardContent } from "@/components/ui/card";

interface ResultsSummaryProps {
  total: number;
  pass: number;
  fail: number;
  pending: number;
}

export function ResultsSummary({ total, pass, fail, pending }: ResultsSummaryProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
      <Card className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <CardContent className="p-3.5 text-center">
          <p className="text-[11px] font-medium text-muted-foreground">Total Students</p>
          <p className="text-xl font-bold text-foreground tabular-nums mt-0.5">{total}</p>
        </CardContent>
      </Card>
      <Card className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <CardContent className="p-3.5 text-center">
          <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">Passed</p>
          <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">{pass}</p>
        </CardContent>
      </Card>
      <Card className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <CardContent className="p-3.5 text-center">
          <p className="text-[11px] font-medium text-red-600 dark:text-red-400">Failed</p>
          <p className="text-xl font-bold text-red-600 dark:text-red-400 tabular-nums mt-0.5">{fail}</p>
        </CardContent>
      </Card>
      <Card className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <CardContent className="p-3.5 text-center">
          <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400">Pending</p>
          <p className="text-xl font-bold text-amber-600 dark:text-amber-400 tabular-nums mt-0.5">{pending}</p>
        </CardContent>
      </Card>
    </div>
  );
}
