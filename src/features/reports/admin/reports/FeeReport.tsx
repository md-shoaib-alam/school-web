"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { IndianRupee, AlertTriangle, Eye, BellRing, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FeeSummary, FeeTypeBreakdown, feeBreakdownConfig } from "./types";
import { SummaryCardSkeleton, ChartSkeleton, TableSkeleton } from "./SummaryComponents";
import { Pagination } from "@/components/shared/pagination";

type OverdueRow = {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  type: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
};

const OVERDUE_PAGE_SIZE = 10;

export function FeeReport() {
  const router = useRouter();
  const { currentTenantSlug } = useAppStore();
  const [recharts, setRecharts] = useState<typeof import("recharts") | null>(null);
  const [summary, setSummary] = useState<FeeSummary>({ totalFees: 0, collected: 0, pending: 0 });
  const [recordCount, setRecordCount] = useState(0);
  const [typeBreakdown, setTypeBreakdown] = useState<FeeTypeBreakdown[]>([]);
  const [overdueTotal, setOverdueTotal] = useState(0);
  const [overdueRows, setOverdueRows] = useState<OverdueRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overduePage, setOverduePage] = useState(1);
  const [sendingReminders, setSendingReminders] = useState(false);
  const [confirmReminders, setConfirmReminders] = useState(false);

  // The button is a two-step arm/confirm because one click pushes to every
  // parent in the school with an overdue fee.
  useEffect(() => {
    if (!confirmReminders) return;
    const t = setTimeout(() => setConfirmReminders(false), 8000);
    return () => clearTimeout(t);
  }, [confirmReminders]);

  const sendFeeReminders = async () => {
    if (!confirmReminders) {
      setConfirmReminders(true);
      return;
    }
    setConfirmReminders(false);
    setSendingReminders(true);
    try {
      const res = await apiFetch("/api/reports/fees/reminders", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Failed to send reminders (${res.status})`);
      toast.success(
        `Reminders queued for ${data.sent} student${data.sent === 1 ? "" : "s"} with overdue fees`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send reminders");
    } finally {
      setSendingReminders(false);
    }
  };

  useEffect(() => {
    import("recharts").then(setRecharts);
  }, []);

  useEffect(() => {
    async function fetchReport() {
      try {
        const res = await apiFetch("/api/reports/fees");
        if (!res.ok) throw new Error("Failed to fetch fees");
        const data = await res.json();
        setSummary(data.summary);
        setRecordCount(data.summary.recordCount);
        setTypeBreakdown(data.typeBreakdown);
        setOverdueTotal(data.overdue.total);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchReport();
  }, []);

  useEffect(() => {
    async function fetchOverdue() {
      const res = await apiFetch(
        `/api/reports/fees?limit=${OVERDUE_PAGE_SIZE}&page=${overduePage}`
      );
      if (!res.ok) return;
      const data = await res.json();
      setOverdueRows(data.overdue.items);
      setOverdueTotal(data.overdue.total);
    }
    fetchOverdue();
  }, [overduePage]);

  const displayedOverdue = overdueRows;
  const overdueTotalPages = Math.max(1, Math.ceil(overdueTotal / OVERDUE_PAGE_SIZE));


  const collectionPct =
    summary.totalFees > 0
      ? ((summary.collected / summary.totalFees) * 100).toFixed(1)
      : "0";

  const summaryCards = [
    {
      label: "Total Fees",
      value: `₹${summary.totalFees.toLocaleString()}`,
      icon: <IndianRupee className="size-4.5 text-[#0D9488] dark:text-teal-300" aria-hidden="true" />,
      iconBg: "bg-[#E6F4F1] dark:bg-teal-950/60",
      badgeClass: "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300",
      sub: `${recordCount.toLocaleString()} records`,
      span: "col-span-2 sm:col-span-1",
    },
    {
      label: "Collected",
      value: `₹${summary.collected.toLocaleString()}`,
      icon: <IndianRupee className="size-4.5 text-[#0D9488] dark:text-teal-300" aria-hidden="true" />,
      iconBg: "bg-[#E6F4F1] dark:bg-teal-950/60",
      badgeClass: "bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300",
      sub: `${collectionPct}% collected`,
      span: "",
    },
    {
      label: "Pending",
      value: `₹${summary.pending.toLocaleString()}`,
      icon: <AlertTriangle className="size-4.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />,
      iconBg: "bg-amber-50 dark:bg-amber-950/50",
      badgeClass: "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300",
      sub: `${overdueTotal} overdue`,
      span: "",
    },
  ];

  if (error) {
    return (
      <Card className="py-0 rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/30 shadow-none">
        <CardContent className="p-6 text-center text-rose-600 dark:text-rose-400">
          <IndianRupee className="size-8 mx-auto mb-2 opacity-60" aria-hidden="true" />
          <p className="text-sm font-semibold">Failed to load fee report</p>
          <p className="text-xs mt-1">{error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {loading ? (
          <>
            <div className="col-span-2 sm:col-span-1"><SummaryCardSkeleton /></div>
            <SummaryCardSkeleton />
            <SummaryCardSkeleton />
          </>
        ) : (
          summaryCards.map((card) => (
            <Card
              key={card.label}
              className={`py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs ${card.span}`}
            >
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                      {card.label}
                    </p>
                    <p className="text-lg sm:text-2xl font-bold mt-1 tabular-nums truncate">
                      {card.value}
                    </p>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold mt-2 tabular-nums ${card.badgeClass}`}>
                      {card.sub}
                    </span>
                  </div>
                  <div className={`size-9 sm:size-10 rounded-full flex items-center justify-center shrink-0 ${card.iconBg}`}>
                    {card.icon}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Fee Breakdown Chart */}
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs overflow-hidden">
        <CardHeader className="p-4 sm:px-5 sm:py-4 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-sm sm:text-base font-semibold">Fee Breakdown by Type</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Collected vs pending amounts grouped by fee type
              </CardDescription>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#0D9488]" />
                Collected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-amber-500" />
                Pending
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-5">
          {loading || !recharts ? (
            <ChartSkeleton />
          ) : typeBreakdown.length === 0 ? (
            <div className="text-center py-10 sm:py-12 text-muted-foreground">
              <div className="size-11 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center mx-auto mb-3">
                <IndianRupee className="size-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium text-foreground">No fee data available</p>
            </div>
          ) : (
            <ChartContainer
              config={feeBreakdownConfig}
              className="h-[250px] sm:h-[300px] w-full"
            >
              {(() => {
                const { BarChart, Bar, XAxis, YAxis, CartesianGrid } = recharts;
                return (
                  <BarChart data={typeBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="type"
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                      tickFormatter={(v: string) =>
                        v.charAt(0).toUpperCase() + v.slice(1)
                      }
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                      tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="collected"
                      fill="var(--color-collected)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={40}
                    />
                    <Bar
                      dataKey="pending"
                      fill="var(--color-pending)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={40}
                    />
                  </BarChart>
                );
              })()}
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Overdue Student Fees */}
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs overflow-hidden">
        <CardHeader className="p-4 sm:px-5 sm:py-4 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="size-9 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-4.5" aria-hidden="true" />
              </div>
              <div>
                <CardTitle className="text-sm sm:text-base font-semibold">
                  Overdue Student Fees
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Records past due date with incomplete payment
                </CardDescription>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="h-9 w-full sm:w-auto rounded-full px-4 text-xs font-semibold shrink-0 border-amber-300/80 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 hover:bg-amber-100/80 dark:hover:bg-amber-900/40 cursor-pointer"
              onClick={sendFeeReminders}
              disabled={sendingReminders || overdueTotal === 0}
            >
              {sendingReminders ? (
                <Loader2 className="size-3.5 mr-1.5 animate-spin" aria-hidden="true" />
              ) : (
                <BellRing className="size-3.5 mr-1.5" aria-hidden="true" />
              )}
              {sendingReminders
                ? "Sending…"
                : confirmReminders
                  ? "Confirm: notify parents"
                  : "Send reminders"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <TableSkeleton rows={4} />
          ) : overdueTotal === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <p className="text-sm">No overdue records found</p>
            </div>
          ) : (
            <div>
              {/* Mobile 1-per-row Card List */}
              <div className="md:hidden p-3 bg-slate-50/40 dark:bg-zinc-950/30 space-y-2.5">
                {displayedOverdue.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 flex items-center justify-between gap-3 shadow-2xs"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <p className="text-sm font-semibold text-foreground truncate">{f.studentName}</p>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <Badge variant="outline" className="rounded-full text-[10px] capitalize px-2 py-0">
                          {f.type}
                        </Badge>
                        <span className="rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 px-2 py-0.5 text-[11px] font-medium tabular-nums">
                          {f.dueDate}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-bold tabular-nums text-foreground">
                        ₹{(f.amount - f.paidAmount).toLocaleString()}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-9 rounded-full border-slate-200/80 dark:border-zinc-800 text-[#0D9488] hover:bg-[#E6F4F1]/60 dark:text-teal-300"
                        aria-label={`View ${f.studentName}'s profile`}
                        onClick={() =>
                          router.push(
                            `/${currentTenantSlug}/students?student=${encodeURIComponent(f.studentId)}`
                          )
                        }
                      >
                        <Eye className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40">
                    <TableRow className="border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                      <TableHead className="px-5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Student</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Fee Type</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Due Date</TableHead>
                      <TableHead className="text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Balance</TableHead>
                      <TableHead className="px-5 w-16" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayedOverdue.map((f) => (
                      <TableRow key={f.id} className="border-slate-100 dark:border-zinc-800 hover:bg-slate-50/70 dark:hover:bg-zinc-900/40">
                        <TableCell className="px-5 py-3.5 font-semibold">
                          {f.studentName}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="rounded-full text-[11px] capitalize px-2.5 py-0.5">
                            {f.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-rose-600 dark:text-rose-400 font-medium text-sm">
                          {f.dueDate}
                        </TableCell>
                        <TableCell className="text-right font-bold tabular-nums">
                          ₹{(f.amount - f.paidAmount).toLocaleString()}
                        </TableCell>
                        <TableCell className="px-5 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 rounded-full hover:text-[#0D9488] hover:bg-[#E6F4F1]/70 dark:hover:bg-teal-950/50"
                            aria-label={`View ${f.studentName}'s profile`}
                            onClick={() =>
                              router.push(
                                `/${currentTenantSlug}/students?student=${encodeURIComponent(f.studentId)}`
                              )
                            }
                          >
                            <Eye className="size-4" aria-hidden="true" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {overdueTotalPages > 1 && (
                <div className="px-4 sm:px-5 pb-2">
                  <Pagination
                    currentPage={overduePage}
                    totalPages={overdueTotalPages}
                    totalItems={overdueTotal}
                    itemsPerPage={10}
                    onPageChange={(page) => setOverduePage(page)}
                  />
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
