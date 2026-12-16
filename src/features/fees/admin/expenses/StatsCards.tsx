"use client";

import { TrendingDown, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StatsCardsProps {
  stats: {
    totalExpenses?: number;
    thisMonthExpenses?: number;
    categoryWiseExpenses?: Array<{
      categoryId: string;
      categoryName: string;
      amount: number;
    }>;
  } | null;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const categories = stats?.categoryWiseExpenses || [];

  return (
    <>
      {/* Mobile Horizontal Scroll Row */}
      <div className="sm:hidden flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
        <div className="flex-1 shrink-0 min-w-[140px] rounded-2xl border border-rose-200/70 dark:border-rose-900/40 bg-white dark:bg-zinc-900 p-3 shadow-2xs flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="size-7 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <TrendingDown className="size-3.5" />
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">Total</span>
          </div>
          <p className="text-lg font-bold text-foreground tabular-nums">
            ₹{(stats?.totalExpenses || 0).toLocaleString()}
          </p>
        </div>

        <div className="flex-1 shrink-0 min-w-[140px] rounded-2xl border border-[#0D9488]/25 bg-white dark:bg-zinc-900 p-3 shadow-2xs flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="size-7 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
              <Calendar className="size-3.5" />
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">This Month</span>
          </div>
          <p className="text-lg font-bold text-foreground tabular-nums">
            ₹{(stats?.thisMonthExpenses || 0).toLocaleString()}
          </p>
        </div>

        {categories.map((c: any) => (
          <div
            key={c.categoryId}
            className="shrink-0 min-w-[130px] rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 shadow-2xs flex flex-col justify-between gap-2"
          >
            <span className="text-[11px] font-medium text-muted-foreground truncate">
              {c.categoryName}
            </span>
            <p className="text-lg font-bold text-foreground tabular-nums">
              ₹{c.amount.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {/* Desktop Grid */}
      <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs py-0 gap-0">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
            <div className="size-10 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <TrendingDown className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Total Expenses</p>
              <p className="text-2xl font-bold text-foreground tabular-nums mt-0.5">
                ₹{(stats?.totalExpenses || 0).toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs py-0 gap-0">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
            <div className="size-10 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
              <Calendar className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">This Month</p>
              <p className="text-2xl font-bold text-foreground tabular-nums mt-0.5">
                ₹{(stats?.thisMonthExpenses || 0).toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="sm:col-span-2">
          <Card className="h-full rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs py-0 gap-0">
            <CardHeader className="py-2.5 px-4 border-b border-slate-100 dark:border-zinc-800">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Category Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="p-3.5 flex items-center gap-2.5 overflow-x-auto no-scrollbar">
              {categories.length === 0 ? (
                <p className="text-xs text-muted-foreground">No category breakdown yet.</p>
              ) : (
                categories.map((c: any) => (
                  <div 
                    key={c.categoryId} 
                    className="flex flex-col items-start min-w-[110px] px-3 py-2 rounded-xl bg-slate-50/80 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800"
                  >
                    <span className="text-[11px] text-muted-foreground truncate w-full">
                      {c.categoryName}
                    </span>
                    <span className="text-sm font-bold text-foreground tabular-nums mt-0.5">
                      ₹{c.amount.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
