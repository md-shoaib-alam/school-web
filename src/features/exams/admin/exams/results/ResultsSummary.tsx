"use client";

import { Card, CardContent } from "@/components/ui/card";

interface ResultsSummaryProps {
  total: number;
  pass: number;
  fail: number;
  pending: number;
}

export function ResultsSummary({ total, pass, fail, pending }: ResultsSummaryProps) {
  return (
    <div className="sticky -top-2.5 sm:-top-4 lg:-top-6 z-20 -mx-2.5 px-2.5 sm:-mx-4 sm:px-4 lg:-mx-6 lg:px-6 py-1.5 bg-background/95 backdrop-blur-md grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <CardContent className="px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="size-2 rounded-full bg-slate-400 shrink-0" />
            <span className="text-xs font-medium text-muted-foreground truncate">Students</span>
          </div>
          <span className="text-lg font-bold text-foreground tabular-nums">{total}</span>
        </CardContent>
      </Card>
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <CardContent className="px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="size-2 rounded-full bg-emerald-500 shrink-0" />
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 truncate">Passed</span>
          </div>
          <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{pass}</span>
        </CardContent>
      </Card>
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <CardContent className="px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="size-2 rounded-full bg-rose-500 shrink-0" />
            <span className="text-xs font-medium text-rose-700 dark:text-rose-400 truncate">Failed</span>
          </div>
          <span className="text-lg font-bold text-rose-600 dark:text-rose-400 tabular-nums">{fail}</span>
        </CardContent>
      </Card>
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <CardContent className="px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="size-2 rounded-full bg-amber-500 shrink-0" />
            <span className="text-xs font-medium text-amber-700 dark:text-amber-400 truncate">Pending</span>
          </div>
          <span className="text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">{pending}</span>
        </CardContent>
      </Card>
    </div>
  );
}
