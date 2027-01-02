"use client";

import { useQuery } from "@tanstack/react-query";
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
import { EmptyState } from "@/components/shared/empty-state";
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

type FeePage = {
  summary: FeeSummary & { recordCount: number };
  typeBreakdown: FeeTypeBreakdown[];
  overdue: { total: number; items: OverdueRow[] };
};

const OVERDUE_PAGE_SIZE = 10;

export function FeeReport() {
  const router = useRouter();
  const currentTenantSlug = useAppStore(store => store.currentTenantSlug);
  const currentUser = useAppStore(store => store.currentUser);
  const [recharts, setRecharts] = useState<typeof import("recharts") | null>(null);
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

  // The paged response already includes the summary and chart.
  const { data, isLoading: loading, error: reportError, isPlaceholderData } = useQuery<FeePage>({
    queryKey: ["fees", "report", currentUser?.tenantId, currentUser?.id, overduePage],
    staleTime: 15_000,
    placeholderData: (previous, query) =>
      query?.queryKey[2] === currentUser?.tenantId && query?.queryKey[3] === currentUser?.id ? previous : undefined,
    queryFn: async ({ signal }): Promise<FeePage> => {
      const res = await apiFetch(`/api/reports/fees?limit=${OVERDUE_PAGE_SIZE}&page=${overduePage}`, { signal });
      if (!res.ok) throw new Error("Failed to fetch fees");
      return res.json();
    },
  });
  const error = !data && reportError?.message;
  const summary = data?.summary ?? { totalFees: 0, collected: 0, pending: 0 };
  const recordCount = data?.summary.recordCount ?? 0;
  const typeBreakdown = data?.typeBreakdown ?? [];
  const overdueTotal = data?.overdue.total ?? 0;
  const displayedOverdue = data?.overdue.items ?? [];
  const overdueTotalPages = Math.max(1, Math.ceil(overdueTotal / OVERDUE_PAGE_SIZE));


  const collectionPct =
    summary.totalFees > 0
      ? ((summary.collected / summary.totalFees) * 100).toFixed(1)
      : "0";

  const summaryCards = [
    {
      label: "Total Fees",
      value: `₹${summary.totalFees.toLocaleString()}`,
      icon: <IndianRupee className="size-4.5 text-brand dark:text-blue-300" aria-hidden="true" />,
      iconBg: "bg-brand/10 dark:bg-brand/20",
      badgeClass: "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300",
      sub: `${recordCount.toLocaleString()} records`,
      span: "col-span-2 sm:col-span-1",
    },
    {
      label: "Collected",
      value: `₹${summary.collected.toLocaleString()}`,
      icon: <IndianRupee className="size-4.5 text-brand dark:text-blue-300" aria-hidden="true" />,
      iconBg: "bg-brand/10 dark:bg-brand/20",
      badgeClass: "bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300",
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
                <span className="size-2 rounded-full bg-brand" />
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
              <div className="size-11 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center mx-auto mb-3">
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
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card shadow-none overflow-hidden">
        <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-200/80 dark:border-zinc-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="size-8 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-sm font-semibold leading-tight">
                    Overdue Student Fees
                  </CardTitle>
                  {overdueTotal > 0 && (
                    <Badge
                      variant="outline"
                      className="rounded-full px-2 py-0 text-[10px] font-semibold tabular-nums border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                    >
                      {overdueTotal}
                    </Badge>
                  )}
                </div>
                <CardDescription className="text-[11px] mt-0.5">
                  Records past due date with incomplete payment
                </CardDescription>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              className={`h-8 w-full sm:w-auto rounded-full px-3.5 text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                confirmReminders
                  ? "border-amber-600 bg-amber-600 text-white hover:bg-amber-700 dark:border-amber-500 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 hover:bg-amber-500/15"
              }`}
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
          {loading || isPlaceholderData ? (
            <TableSkeleton rows={4} />
          ) : overdueTotal === 0 ? (
            <EmptyState
              icon={<AlertTriangle />}
              title="No overdue fees"
              description="All student fee records are currently up to date."
              variant="brand"
            />
          ) : (
            <div>
              {/* Mobile 1-per-row Card List */}
              <div className="md:hidden p-3 bg-muted/20 space-y-2">
                {displayedOverdue.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-card px-3 py-2.5 flex items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <p className="text-[13px] font-semibold text-foreground truncate">{f.studentName}</p>
                        {f.className && (
                          <span className="text-[11px] text-muted-foreground shrink-0">· {f.className}</span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" className="rounded-full text-[10px] capitalize px-2 py-0 border-border/80 bg-muted/50 text-foreground/80">
                          {f.type}
                        </Badge>
                        <span className="rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 px-2 py-0 text-[10px] font-medium tabular-nums">
                          {f.dueDate}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[13px] font-bold tabular-nums text-foreground">
                        ₹{(f.amount - f.paidAmount).toLocaleString()}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-8 rounded-full border-slate-200/80 dark:border-zinc-800 text-brand hover:bg-brand/10 hover:text-brand dark:text-blue-400"
                        aria-label={`View ${f.studentName}'s profile`}
                        onClick={() =>
                          router.push(
                            `/${currentTenantSlug}/students?student=${encodeURIComponent(f.studentId)}`
                          )
                        }
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto no-scrollbar">
                <Table>
                  <TableHeader>
                    <TableRow className="h-10 border-b border-slate-200/80 dark:border-zinc-800 hover:bg-transparent">
                      <TableHead className="px-5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Student</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Class</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Fee Type</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Due Date</TableHead>
                      <TableHead className="text-right text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Balance</TableHead>
                      <TableHead className="px-5 w-16 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayedOverdue.map((f) => (
                      <TableRow key={f.id} className="border-slate-100 dark:border-zinc-800/70 hover:bg-muted/30 transition-colors">
                        <TableCell className="px-5 py-2.5 text-[13px] font-semibold text-foreground whitespace-nowrap">
                          {f.studentName}
                        </TableCell>
                        <TableCell className="py-2.5 text-xs text-muted-foreground whitespace-nowrap">
                          {f.className || "—"}
                        </TableCell>
                        <TableCell className="py-2.5">
                          <Badge variant="outline" className="rounded-full text-[10px] font-medium capitalize px-2 py-0 border-border/80 bg-muted/40 text-foreground/85">
                            {f.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-2.5 text-rose-600 dark:text-rose-400 font-medium text-xs tabular-nums whitespace-nowrap">
                          {f.dueDate}
                        </TableCell>
                        <TableCell className="py-2.5 text-right text-[13px] font-semibold tabular-nums text-foreground whitespace-nowrap">
                          ₹{(f.amount - f.paidAmount).toLocaleString()}
                        </TableCell>
                        <TableCell className="px-5 py-2.5 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 rounded-full text-muted-foreground hover:text-brand hover:bg-brand/10 dark:hover:text-blue-400 cursor-pointer"
                            aria-label={`View ${f.studentName}'s profile`}
                            onClick={() =>
                              router.push(
                                `/${currentTenantSlug}/students?student=${encodeURIComponent(f.studentId)}`
                              )
                            }
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {overdueTotalPages > 1 && (
                <div className="px-4 sm:px-5">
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
