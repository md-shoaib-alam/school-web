import { feeStatus } from "../../../lib/fee-balances";
import { DocumentPreview } from "../receipts/DocumentPreview";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, Receipt } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { allPages } from '@/lib/all-pages';
import { receiptStatusConfig, paymentMethodIcons } from '../config';
import type { FeeReceipt, FeeItem } from '../types';

export function StudentFeeHistory({ studentId, expanded = false, fees = [] }: { fees?: FeeItem[]; studentId: string; expanded?: boolean }) {
  const { data: receipts = [], isError, isLoading, refetch } = useQuery({
    queryKey: ['fee-receipts', 'student-history', studentId],
    queryFn: ({ signal }) => allPages<FeeReceipt>(`/api/fee-receipts?studentId=${studentId}`, signal),
  });
  if (isError) {
    return (
      <div className="py-4 text-center">
        <Button type="button" variant="outline" size="sm" className="rounded-full text-xs" onClick={() => refetch()}>
          Unable to load receipts. Retry
        </Button>
      </div>
    );
  }
  if (isLoading) {
    if (expanded) {
      return (
        <div className="space-y-2.5" aria-busy="true">
          {[...Array(2)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      );
    }
    return (
      <Card className="gap-0 overflow-hidden py-0" aria-busy="true">
        <CardHeader className="border-b px-4 py-3">
          <CardTitle className="text-base">Payment history</CardTitle>
        </CardHeader>
        <CardContent className="divide-y p-0">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex flex-col gap-2.5 p-3 sm:flex-row sm:items-center sm:gap-3">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <Skeleton className="size-9 sm:size-10 rounded-xl shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-44" />
                  <Skeleton className="h-3 w-28" />
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-zinc-800/80 sm:border-0 sm:pt-0 sm:gap-3">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-14" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <Skeleton className="h-8 w-20 rounded-full" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }
  const linked = new Set(receipts.flatMap(r => [
    ...(r.feeIds || "").split(","), ...(r.feeItems || []).map(item => item.feeId),
  ]));
  const unmatched = fees.filter(f => !linked.has(f.id) &&
    !receipts.some(r => r.id === f.receiptId || r.receiptNumber === f.receiptNumber) &&
    (!["pending", "overdue", "partially_paid"].includes(f.status) || f.amount - f.concession <= f.paidAmount));
  if (!receipts.length && !unmatched.length) {
    return expanded ? (
      <div className="py-8 text-center space-y-2">
        <div className="mx-auto grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
          <Receipt className="size-5" aria-hidden="true" />
        </div>
        <p className="text-xs text-muted-foreground">No receipts issued for this student.</p>
      </div>
    ) : null;
  }
  if (expanded) {
    return (
      <div className="space-y-2.5">
        {receipts.map(r => (
          <article
            key={r.id}
            className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 p-3.5 sm:p-4 space-y-2.5 text-sm shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="font-mono text-xs sm:text-sm font-semibold text-foreground break-all">
                {r.receiptNumber}
              </strong>
              <Badge
                variant="outline"
                className={`${(receiptStatusConfig[r.status] || receiptStatusConfig.completed).bg} border-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize shrink-0`}
              >
                {r.status}
              </Badge>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground capitalize">
              <span className="text-[#0D9488] dark:text-teal-300 shrink-0" aria-hidden="true">
                {paymentMethodIcons[r.paymentMethod] || <DollarSign className="size-3.5" />}
              </span>
              <span>{r.paidDate} · {r.paymentMethod}</span>
            </p>
            {!!r.feeItems?.length && (
              <div className="space-y-1 pt-0.5 text-xs sm:text-sm">
                {r.feeItems.map((item, i) => (
                  <div key={i} className="flex items-center justify-between gap-3">
                    <span className="text-foreground/90 break-words">{item.feeCategoryName || item.type}</span>
                    <span className="tabular-nums font-medium shrink-0">
                      ₹{item.paidAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-center justify-between border-t border-slate-200/70 dark:border-zinc-800 pt-2.5 text-xs sm:text-sm font-semibold">
              <span className="text-muted-foreground">Amount paid</span>
              <span className="text-[#0D9488] dark:text-teal-300 tabular-nums">
                ₹{r.paidAmount.toLocaleString("en-IN")}
              </span>
            </div>
            <DocumentPreview receipt={r} />
          </article>
        ))}
      </div>
    );
  }
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <CardHeader className="border-b px-4 py-3">
        <CardTitle className="text-base">Payment history</CardTitle>
      </CardHeader>
      <CardContent className="@container max-h-96 overflow-y-auto p-0">
        <div className="divide-y">
          {unmatched.map(f => (
            <div key={f.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
              <span className="min-w-0 break-words">{f.feeCategoryName || f.type} · {f.dueDate}</span>
              <span className="capitalize shrink-0">{feeStatus(f) === "waived" ? "Waived" : `₹${f.paidAmount.toLocaleString("en-IN")} paid`}</span>
            </div>
          ))}
          {receipts.map(r => (
            <div key={r.id} className="flex flex-col gap-3 p-3.5 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/20 transition-colors @min-[32rem]:flex-row @min-[32rem]:items-center @min-[32rem]:gap-3">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="size-9 @min-[32rem]:size-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  {paymentMethodIcons[r.paymentMethod] || <DollarSign className="size-4 @min-[32rem]:size-5" />}
                </div>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <p className="text-sm font-semibold leading-snug break-words">{r.feeItems?.map(item => item.feeCategoryName || item.type).filter(Boolean).join(", ") || "Payment"}</p>
                  <p className="[overflow-wrap:anywhere] font-mono text-xs text-muted-foreground">{r.receiptNumber}</p>
                  <p className="text-xs text-muted-foreground capitalize">{r.paidDate} · {r.paymentMethod}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-zinc-800/80 @min-[32rem]:border-0 @min-[32rem]:pt-0 @min-[32rem]:flex-nowrap @min-[32rem]:justify-end @min-[32rem]:gap-3 shrink-0">
                <div className="flex items-center gap-2 @min-[32rem]:block @min-[32rem]:text-right">
                  <p className="font-semibold text-sm text-emerald-600 dark:text-emerald-400 tabular-nums">₹{r.paidAmount.toLocaleString("en-IN")}</p>
                  <Badge variant="outline" className={`${(receiptStatusConfig[r.status] || receiptStatusConfig.completed).bg} border-0 text-xs capitalize`}>{r.status}</Badge>
                </div>
                <DocumentPreview receipt={r} />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
