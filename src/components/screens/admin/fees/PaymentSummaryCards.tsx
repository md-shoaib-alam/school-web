"use client";

import { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Receipt, Wallet, CreditCard, Coins } from 'lucide-react';
import { useFeeReceipts } from '@/hooks/use-fees';

export function PaymentSummaryCards() {
  const thisMonthFromDate = useMemo(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().split('T')[0];
  }, []);

  const currentMonthName = useMemo(() => {
    return new Date().toLocaleString('default', { month: 'long' });
  }, []);

  const { data: statsData, isLoading } = useFeeReceipts({
    fromDate: thisMonthFromDate,
    mode: 'stats'
  }) as any;

  const thisMonthTotal = statsData?.totalAmount || 0;
  const thisMonthCount = statsData?.totalCount || 0;
  const methodBreakdown = statsData?.methods || {
    cash: { amount: 0, count: 0 },
    online: { amount: 0, count: 0 },
    cheque: { amount: 0, count: 0 }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Card className="rounded-2xl border  bg-card p-5 space-y-3">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-3 w-32" />
        </Card>
        <div className="flex overflow-x-auto gap-4 pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:pb-0">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="min-w-[240px] sm:min-w-0 rounded-2xl border  bg-card p-5 space-y-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-3 w-32" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Compact Horizontal Scroll Row */}
      <div className="sm:hidden flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
        <div className="shrink-0 min-w-[155px] rounded-2xl border border-[#0D9488]/25 bg-white dark:bg-zinc-900 p-3 shadow-2xs flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="size-7 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
              <Receipt className="size-3.5" />
            </span>
            <span className="text-[11px] font-medium text-muted-foreground truncate">Total ({currentMonthName})</span>
          </div>
          <p className="text-lg font-bold text-[#0D9488] dark:text-teal-300 tabular-nums">₹{thisMonthTotal.toLocaleString()}</p>
        </div>

        <div className="shrink-0 min-w-[135px] rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 shadow-2xs flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="size-7 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Wallet className="size-3.5" />
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">Cash</span>
          </div>
          <p className="text-lg font-bold text-foreground tabular-nums">₹{(methodBreakdown.cash?.amount || 0).toLocaleString()}</p>
        </div>

        <div className="shrink-0 min-w-[135px] rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 shadow-2xs flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="size-7 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <CreditCard className="size-3.5" />
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">Online</span>
          </div>
          <p className="text-lg font-bold text-foreground tabular-nums">₹{(methodBreakdown.online?.amount || 0).toLocaleString()}</p>
        </div>

        <div className="shrink-0 min-w-[135px] rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 shadow-2xs flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="size-7 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Coins className="size-3.5" />
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">Cheque</span>
          </div>
          <p className="text-lg font-bold text-foreground tabular-nums">₹{(methodBreakdown.cheque?.amount || 0).toLocaleString()}</p>
        </div>
      </div>

      {/* Desktop Grid */}
      <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-linear-to-br from-white to-teal-50/20 dark:from-zinc-950 dark:to-teal-950/10 p-5 flex flex-col justify-between shadow-2xs hover:shadow-sm hover:border-[#0D9488]/30 transition-all duration-300 group">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-foreground font-bold uppercase tracking-wider block">Total Collected ({currentMonthName})</span>
              <div className="p-2 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300">
                <Receipt className="size-4" />
              </div>
            </div>
            <span className="text-2xl font-extrabold text-[#0D9488] dark:text-teal-300 block tracking-tight tabular-nums">
              ₹{thisMonthTotal.toLocaleString()}
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground mt-4 flex items-center gap-1.5 font-medium border-t pt-2">
            <span className="inline-block size-1.5 rounded-full bg-[#0D9488] animate-pulse" />
            {thisMonthCount} receipts issued
          </div>
        </Card>

        <Card className="relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 flex flex-col justify-between shadow-2xs hover:shadow-sm transition-all duration-300">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-foreground font-bold uppercase tracking-wider block">Cash Payments</span>
              <div className="p-2 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
                <Wallet className="size-4" />
              </div>
            </div>
            <span className="text-2xl font-extrabold text-foreground block tracking-tight tabular-nums">
              ₹{(methodBreakdown.cash?.amount || 0).toLocaleString()}
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground mt-4 flex items-center gap-1.5 font-medium border-t pt-2">
            <span className="inline-block size-1.5 rounded-full bg-amber-500" />
            {methodBreakdown.cash?.count || 0} transactions
          </div>
        </Card>

        <Card className="relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 flex flex-col justify-between shadow-2xs hover:shadow-sm transition-all duration-300">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-foreground font-bold uppercase tracking-wider block">Online Payments</span>
              <div className="p-2 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                <CreditCard className="size-4" />
              </div>
            </div>
            <span className="text-2xl font-extrabold text-foreground block tracking-tight tabular-nums">
              ₹{(methodBreakdown.online?.amount || 0).toLocaleString()}
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground mt-4 flex items-center gap-1.5 font-medium border-t pt-2">
            <span className="inline-block size-1.5 rounded-full bg-indigo-500" />
            {methodBreakdown.online?.count || 0} transactions
          </div>
        </Card>

        <Card className="relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 flex flex-col justify-between shadow-2xs hover:shadow-sm transition-all duration-300">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-foreground font-bold uppercase tracking-wider block">Cheque Payments</span>
              <div className="p-2 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
                <Coins className="size-4" />
              </div>
            </div>
            <span className="text-2xl font-extrabold text-foreground block tracking-tight tabular-nums">
              ₹{(methodBreakdown.cheque?.amount || 0).toLocaleString()}
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground mt-4 flex items-center gap-1.5 font-medium border-t pt-2">
            <span className="inline-block size-1.5 rounded-full bg-rose-500" />
            {methodBreakdown.cheque?.count || 0} transactions
          </div>
        </Card>
      </div>
    </>
  );
}
