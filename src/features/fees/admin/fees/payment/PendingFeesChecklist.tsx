"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { feeSummary } from "@/features/fees/lib/fee-balances";
import { feeStatusConfig } from "../config";
import { Checkbox } from "@/components/ui/checkbox";
import { Percent, CheckCircle2, Users } from "lucide-react";
import type { StudentOption, FeeItem, FeeConcession } from "../types";

interface PendingFeesChecklistProps {
  selectedStudent: StudentOption;
  fees: FeeItem[];
  canCreate: boolean;
  concessions: FeeConcession[];
  pendingFees: FeeItem[];
  loadingFees: boolean;
  selectedFeeIds: Set<string>;
  onToggleFee: (id: string) => void;
  onToggleAll: () => void;
  onOpenManualPayment: () => void;
  siblings?: { id: string; name: string; className: string }[];
  onSelectSibling?: (siblingId: string) => void;
}

export function PendingFeesChecklist({
  selectedStudent,
  fees,
  canCreate,
  concessions,
  pendingFees,
  loadingFees,
  selectedFeeIds,
  onToggleFee,
  onToggleAll,
  onOpenManualPayment,
  siblings = [],
  onSelectSibling,
}: PendingFeesChecklistProps) {
  const { paid, pending, overdue } = feeSummary(fees);
  const outstanding = Math.round((pending + overdue) * 100) / 100;
  const pendingIds = new Set(pendingFees.map(fee => fee.id));
  const otherFees = fees.filter(fee => !pendingIds.has(fee.id));
  const metrics = [
    ["Total fees", fees.reduce((sum, f) => sum + f.amount, 0), "text-foreground"],
    ["Concessions", fees.reduce((sum, f) => sum + f.concession, 0), "text-muted-foreground"],
    ["Paid", paid, "text-emerald-600 dark:text-emerald-400"],
    ["Outstanding", outstanding, "text-teal-700 dark:text-teal-300"],
  ] as const;
  return (
    <div className="space-y-4">
      {/* Student Header */}
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs">
        <CardContent className="p-3.5 sm:p-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="size-10 sm:size-12 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center text-sm sm:text-base font-bold shrink-0">
              {selectedStudent.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-foreground text-sm sm:text-base truncate">{selectedStudent.name}</p>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">{selectedStudent.className} • Roll: {selectedStudent.rollNumber}{selectedStudent.phone && ' • ' + selectedStudent.phone}</p>
            </div>
          </div>

          {!loadingFees && (
            <dl className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-3 sm:grid-cols-4">
              {metrics.map(([label, value, color]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className={`text-lg font-bold tabular-nums ${color}`}>₹{value.toLocaleString("en-IN")}</dd>
                  {label === "Outstanding" && overdue > 0 && (
                    <dd className="text-xs text-rose-600 dark:text-rose-400">₹{overdue.toLocaleString("en-IN")} overdue</dd>
                  )}
                </div>
              ))}
            </dl>
          )}
          {siblings.length > 0 && (
            <div className="mt-3 pt-3 border-t border-dashed border-secondary/80 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5 shrink-0 select-none">
                <Users className="size-3.5 text-emerald-600" />
                Siblings:
              </span>
              <div className="flex flex-wrap gap-2">
                {siblings.map(sib => (
                  <button
                    key={sib.id}
                    type="button"
                    onClick={() => onSelectSibling?.(sib.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50/50 hover:bg-emerald-100/80 text-emerald-700 hover:text-emerald-800 border border-emerald-200/50 hover:border-emerald-300 dark:bg-emerald-950/20 dark:hover:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/40 transition-all cursor-pointer shadow-sm select-none"
                  >
                    <span>{sib.name}</span>
                    <span className="text-[10px] opacity-70 bg-emerald-100/50 dark:bg-emerald-900/40 px-1.5 py-0.5 rounded-md font-normal">{sib.className}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Concessions Info */}
      {concessions.length > 0 && (
        <Card className="border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-900/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <Percent className="size-4" />Active Concessions
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <div className="space-y-1">
              {concessions.map(c => (
                <div key={c.id} className="flex items-center gap-2 text-sm">
                  <Badge variant="outline" className="text-xs">{c.concessionType.replace('_', ' ')}</Badge>
                  <span>{c.concessionType === 'percentage' ? `${c.amount}%` : `₹${c.amount}`}</span>
                  {c.reason && <span className="text-muted-foreground">({c.reason})</span>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pending Fees */}
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden">
        <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <CardTitle className="text-sm sm:text-base">Pending Fees</CardTitle>
              <CardDescription className="text-xs">{pendingFees.length} pending fee(s)</CardDescription>
            </div>
            {canCreate && !loadingFees && <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Button 
                variant="outline" 
                size="sm" 
                className="h-8 rounded-full px-3 text-xs font-semibold text-[#0D9488] border-[#0D9488]/30 bg-[#E6F4F1]/50 hover:bg-[#E6F4F1] cursor-pointer"
                onClick={onOpenManualPayment}
              >
                Add Fee
              </Button>
              {pendingFees.length > 0 && (
                <Button variant="outline" size="sm" className="h-8 rounded-full px-3 text-xs font-semibold cursor-pointer" onClick={onToggleAll}>
                  {selectedFeeIds.size === pendingFees.length ? 'Deselect All' : 'Select All'}
                </Button>
              )}
            </div>}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loadingFees ? (
            <div className="p-6 space-y-3">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : pendingFees.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              <CheckCircle2 className="size-10 mx-auto mb-2 text-emerald-500 opacity-50" />
              <p>{fees.length ? "No pending fees." : "No fees assigned."}</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
              {pendingFees.map(fee => (
                <div 
                  key={fee.id} 
                  role={canCreate ? "button" : undefined}
                  aria-pressed={canCreate ? selectedFeeIds.has(fee.id) : undefined}
                  className="w-full flex items-center gap-3 px-4 py-3 sm:px-5 sm:py-3.5 hover:bg-[#E6F4F1]/40 dark:hover:bg-teal-950/20 transition-colors [&[role=button]]:cursor-pointer text-left"
                  onClick={() => canCreate && onToggleFee(fee.id)}
                  tabIndex={canCreate ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (!canCreate) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onToggleFee(fee.id);
                    }
                  }}
                >
                  {canCreate && <Checkbox tabIndex={-1} aria-hidden checked={selectedFeeIds.has(fee.id)} />}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{fee.feeCategoryName || fee.type}</p>
                    <p className="text-xs text-muted-foreground">Due: {fee.dueDate}</p>
                    <span className="text-xs capitalize text-muted-foreground">{fee.status.replaceAll("_", " ")}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm">₹{fee.amount.toLocaleString()}</p>
                    {fee.concession > 0 && <p className="text-xs text-amber-600">-₹{fee.concession.toLocaleString()} concession</p>}
                    {fee.paidAmount > 0 && <p className="text-xs text-blue-600">-₹{fee.paidAmount.toLocaleString()} previously paid</p>}
                    {(fee.paidAmount > 0 || fee.concession > 0) && (
                      <p className="text-xs font-bold text-emerald-600 border-t mt-1 pt-1">Bal: ₹{(fee.amount - fee.concession - fee.paidAmount).toLocaleString()}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      {!loadingFees && otherFees.length > 0 && (
        <details className="rounded-2xl border bg-card shadow-2xs">
          <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">Other fee records ({otherFees.length})</summary>
          {otherFees.map(fee => (
            <div key={fee.id} className="flex items-center justify-between gap-2 border-t px-4 py-3 text-sm">
              <div>
                <p className="font-medium">{fee.feeCategoryName || fee.type}</p>
                <p className="text-xs text-muted-foreground">Due {fee.dueDate} · ₹{fee.amount.toLocaleString()} · ₹{fee.concession.toLocaleString()} concession</p>
              </div>
              <div className="text-right">
                <Badge className={feeStatusConfig[fee.status]?.bg}>{fee.status.replaceAll("_", " ")}</Badge>
                <p className="text-xs">₹{fee.paidAmount.toLocaleString()} paid</p>
              </div>
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
