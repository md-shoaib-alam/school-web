"use client";

import { Card } from "@/components/ui/card";
import { IndianRupee, CheckCircle2, Clock, AlertTriangle } from "lucide-react";

interface FeeSummaryProps {
  total: number;
  paid: number;
  pending: number;
  overdue: number;
}

export function FeeSummary({ total, paid, pending, overdue }: FeeSummaryProps) {
  const dueAmount = (Math.round(pending * 100) + Math.round(overdue * 100)) / 100;
  const dueTheme = overdue > 0
    ? {
        card: "to-red-50/20 dark:to-red-950/10 border-red-200/70 dark:border-red-900/40",
        iconBg: "bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400",
        amount: "text-red-600 dark:text-red-400",
        dot: "bg-red-500",
      }
    : dueAmount > 0
      ? {
          card: "to-amber-50/20 dark:to-amber-950/10 border-amber-200/70 dark:border-amber-900/40",
          iconBg: "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400",
          amount: "text-amber-600 dark:text-amber-400",
          dot: "bg-amber-500",
        }
      : {
          card: "to-emerald-50/20 dark:to-emerald-950/10 border-slate-200/80 dark:border-zinc-800",
          iconBg: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400",
          amount: "text-emerald-600 dark:text-emerald-400",
          dot: "bg-emerald-500",
        };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
      <Card className={`sm:hidden rounded-2xl border bg-linear-to-br from-white dark:from-zinc-950 p-4 flex flex-col justify-between shadow-2xs ${dueTheme.card}`}>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-foreground font-bold uppercase tracking-wider block">
              Amount Due
            </span>
            <div className={`p-2 rounded-lg ${dueTheme.iconBg}`}>
              <Clock className="size-4" />
            </div>
          </div>
          <span className={`text-2xl font-extrabold block tracking-tight tabular-nums ${dueTheme.amount}`}>
            ₹{dueAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </span>
        </div>
        <div className="text-[11px] text-muted-foreground mt-4 flex items-center gap-1.5 font-medium border-t pt-2">
          <span className={`inline-block size-1.5 rounded-full ${dueTheme.dot} ${dueAmount > 0 ? "animate-pulse" : ""}`} />
          {overdue > 0 ? (
            <span className="text-red-600 dark:text-red-400">
              Includes ₹{overdue.toLocaleString("en-IN")} overdue
            </span>
          ) : dueAmount > 0 ? (
            <span>Pending fee balance</span>
          ) : (
            <span>All dues cleared</span>
          )}
        </div>
      </Card>
      <Card className="lg:col-span-1 relative overflow-hidden rounded-xl border  bg-linear-to-br from-white to-zinc-50/10 dark:from-zinc-950 dark:to-zinc-900/5 p-5 hidden sm:flex flex-col justify-between shadow-xs hover:shadow-md hover: dark:hover: transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-20 h-20 bg-muted0/5 dark:bg-muted0/10 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-300" />
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-foreground font-bold uppercase tracking-wider block">Total Fees</span>
            <div className="p-2 rounded-lg bg-muted text-foreground">
              <IndianRupee className="size-4" />
            </div>
          </div>
          <span className="text-2xl font-extrabold text-foreground block tracking-tight">
            ₹{total.toLocaleString()}
          </span>
        </div>
        <div className="text-[10px] text-muted-foreground mt-4 flex items-center gap-1.5 font-medium border-t pt-2 ">
          <span className="inline-block size-1.5 rounded-full bg-muted0" />
          Overall fee structure
        </div>
      </Card>

      <div className="hidden gap-4 sm:grid sm:grid-cols-3 lg:col-span-3">
        {/* Paid Amount */}
        <Card className="min-w-[240px] sm:min-w-0 relative overflow-hidden rounded-xl border  bg-linear-to-br from-white to-emerald-50/10 dark:from-zinc-950 dark:to-emerald-950/5 p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-emerald-500/30 dark:hover:border-emerald-500/20 transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-300" />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-foreground font-bold uppercase tracking-wider block">Paid Amount</span>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="size-4" />
              </div>
            </div>
            <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 block tracking-tight">
              ₹{paid.toLocaleString()}
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground mt-4 flex items-center gap-1.5 font-medium border-t pt-2 ">
            <span className="inline-block size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Total settled payments
          </div>
        </Card>

        {/* Pending */}
        <Card className="min-w-[240px] sm:min-w-0 relative overflow-hidden rounded-xl border  bg-linear-to-br from-white to-amber-50/10 dark:from-zinc-950 dark:to-amber-950/5 p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-amber-500/30 dark:hover:border-amber-500/20 transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 dark:bg-amber-500/10 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-300" />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-foreground font-bold uppercase tracking-wider block">Pending</span>
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
                <Clock className="size-4" />
              </div>
            </div>
            <span className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 block tracking-tight">
              ₹{pending.toLocaleString()}
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground mt-4 flex items-center gap-1.5 font-medium border-t pt-2 ">
            <span className="inline-block size-1.5 rounded-full bg-amber-500" />
            Awaiting payment
          </div>
        </Card>

        {/* Overdue */}
        <Card className="min-w-[240px] sm:min-w-0 relative overflow-hidden rounded-xl border  bg-linear-to-br from-white to-red-50/10 dark:from-zinc-950 dark:to-red-950/5 p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-red-500/30 dark:hover:border-red-500/20 transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-red-500/5 dark:bg-red-500/10 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-300" />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-foreground font-bold uppercase tracking-wider block">Overdue</span>
              <div className="p-2 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400">
                <AlertTriangle className="size-4" />
              </div>
            </div>
            <span className="text-2xl font-extrabold text-red-600 dark:text-red-400 block tracking-tight">
              ₹{overdue.toLocaleString()}
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground mt-4 flex items-center gap-1.5 font-medium border-t pt-2 ">
            <span className="inline-block size-1.5 rounded-full bg-red-500" />
            Passed due date
          </div>
        </Card>
      </div>
    </div>
  );
}
