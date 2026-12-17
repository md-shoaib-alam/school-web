"use client";

import { useRosterSearch, useUrlSearch } from "@/hooks/use-url-search";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Banknote, Plus, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { useDebounce } from "@/hooks/use-debounce";
import { FeeTabHeader } from "../config";
import { PaymentSummaryCards, money } from "./PaymentSummaryCards";
import { StudentFeeHistory } from "./StudentFeeHistory";
import type { StudentOption, ClassOption } from "../types";

const statuses = {
  partial: ["Part paid", "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"],
  unpaid: ["Unpaid", "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"],
  paid: ["Paid", "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"],
  unbilled: ["Unbilled", "bg-muted text-muted-foreground"],
} as const;
type Amounts = { billed: number; paid: number; due: number };
type Row = StudentOption & Amounts & { admissionNo?: string; status: keyof typeof statuses };
type Results = Amounts & { items: Row[]; total: number };
const limit = 25;

export function StudentSelector({ classes, canCreate, onSelectStudent, visible }: {
  classes: ClassOption[];
  canCreate: boolean;
  onSelectStudent: (student: StudentOption) => void;
  visible: boolean;
}) {
  const { search, setSearch, currentPage: page, updateUrlParams: setPage } = useRosterSearch();
  const [classId, setClass] = useUrlSearch("classId");
  const [status, setStatus] = useUrlSearch("status");
  const [receipt, setReceipt] = useState<Row | null>(null);
  const term = useDebounce(search.trim(), 250);
  const { data, isError, refetch } = useQuery<Results>({
    queryKey: ["fees", "student-balances", term, classId, status, page],
    enabled: visible,
    staleTime: 0,
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams({ mode: "student-balances", page: String(page), limit: String(limit), search: term, classId, status });
      const res = await apiFetch("/api/fees?" + params, { signal });
      if (!res.ok) throw new Error("Unable to load student balances");
      return res.json();
    },
  });
  if (!visible) return null;
  return (
    <>
      <FeeTabHeader
        icon={<Banknote className="size-3.5" />}
        title="Student Fees"
        right={
          canCreate ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 px-3.5 sm:px-4 rounded-full border-[#0D9488]/30 text-[#0D9488] hover:bg-[#E6F4F1]/60 dark:text-teal-300 dark:hover:bg-teal-950/40 text-xs font-semibold shadow-2xs gap-1.5"
            >
              <a href="fees" title="Choose a fee structure and assign it to students">
                <Plus className="size-3.5" />
                <span>Generate Bills</span>
              </a>
            </Button>
          ) : undefined
        }
      />

      <PaymentSummaryCards totals={data} loading={!data && !isError} />

      <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden py-0 gap-0">
        <CardHeader className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-4 sm:p-5 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex items-center gap-2 min-w-0">
            <CardTitle className="text-sm sm:text-base font-semibold flex items-center gap-2">
              <Users className="size-4 text-[#0D9488]" aria-hidden="true" />
              <span>Fee status by student</span>
            </CardTitle>
            {data && (
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                {data.total}
              </span>
            )}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-64 min-w-0">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" aria-hidden="true" />
              <Input
                type="search"
                aria-label="Search students"
                className="h-9 pl-9.5 rounded-full bg-background border-slate-200/90 dark:border-zinc-800 text-xs sm:text-sm shadow-2xs"
                placeholder="Search by name, admission or roll no."
                value={search}
                onChange={e => { setSearch(e.target.value); }}
              />
            </div>
            <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
              <Select
                value={classId || "all"}
                onValueChange={(v) => { setClass(v === "all" ? "" : v); }}
              >
                <SelectTrigger
                  aria-label="Class"
                  className="w-full sm:w-40 h-9 rounded-full bg-background border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs"
                >
                  <SelectValue placeholder="All classes" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="all" className="rounded-xl text-xs">All classes</SelectItem>
                  {classes.map(c => (
                    <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs">
                      {[c.name, c.section].filter(Boolean).join(" · ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={status || "all"}
                onValueChange={(v) => { setStatus(v === "all" ? "" : v); }}
              >
                <SelectTrigger
                  aria-label="Fee status"
                  className="w-full sm:w-36 h-9 rounded-full bg-background border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs"
                >
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="all" className="rounded-xl text-xs">All statuses</SelectItem>
                  {Object.entries(statuses).map(([key, [label]]) => (
                    <SelectItem key={key} value={key} className="rounded-xl text-xs">
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {isError ? (
            <div className="p-6 text-center">
              <Button variant="outline" className="rounded-full" onClick={() => refetch()}>
                Unable to load balances. Retry
              </Button>
            </div>
          ) : !data ? (
            <div aria-busy="true">
              <span className="sr-only" role="status">Loading student fee balances…</span>
              <div className="space-y-2.5 bg-slate-50/40 p-3 dark:bg-zinc-950/30 lg:hidden">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-3 items-center gap-2.5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 shadow-2xs"
                  >
                    <div className="col-span-2 space-y-1.5">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <Skeleton className="ml-auto h-3.5 w-14" />
                    <Skeleton className="h-7 w-16" />
                    <Skeleton className="h-7 w-16" />
                    <Skeleton className="h-7 w-16" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="col-span-2 h-9 w-full rounded-full" />
                  </div>
                ))}
              </div>
              <div className="hidden divide-y divide-slate-100 dark:divide-zinc-800 lg:block">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="grid grid-cols-7 items-center gap-4 px-5 py-3.5">
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                    <Skeleton className="h-3.5 w-16" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="ml-auto h-8 w-28 rounded-full" />
                  </div>
                ))}
              </div>
            </div>
          ) : !data.items.length ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-foreground">No matching students.</p>
              {page > 1 && (
                <Button variant="outline" size="sm" className="rounded-full text-xs" onClick={() => setPage(1)}>
                  Return to first page
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="lg:overflow-x-auto">
                <table className="block w-full text-left text-sm lg:table">
                  <thead className="hidden bg-slate-50/80 dark:bg-zinc-800/40 text-[11px] uppercase tracking-wider text-slate-500 lg:table-header-group">
                    <tr>
                      {["Student", "Class", "Total fees", "Paid", "Due", "Status", "Action"].map((h, i) => (
                        <th
                          key={h}
                          className={`px-3 py-3 font-semibold ${i === 0 ? "pl-5" : ""} ${i === 6 ? "pr-5 text-right" : ""}`}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="block p-3 bg-slate-50/40 dark:bg-zinc-950/30 space-y-2.5 lg:p-0 lg:bg-transparent lg:space-y-0 lg:table-row-group">
                    {data.items.map(row => {
                      const [label, color] = statuses[row.status];
                      const collect = canCreate && row.due > 0;
                      return (
                        <tr
                          key={row.id}
                          className="grid grid-cols-3 items-center gap-2 sm:gap-3 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 sm:p-3.5 shadow-2xs lg:table-row lg:rounded-none lg:border-0 lg:border-t lg:border-slate-100 dark:lg:border-zinc-800 lg:bg-transparent lg:p-0 lg:shadow-none lg:hover:bg-slate-50/70 dark:lg:hover:bg-zinc-800/30 transition-colors"
                        >
                          <td className="col-span-2 min-w-0 lg:pl-5 lg:pr-3 lg:py-3.5">
                            <button
                              className="text-left font-semibold text-sm text-foreground hover:text-[#0D9488] hover:underline truncate max-w-full cursor-pointer"
                              onClick={() => onSelectStudent(row)}
                            >
                              {row.name}
                            </button>
                            <div className="text-xs text-muted-foreground truncate">
                              {row.admissionNo || "Roll " + row.rollNumber}
                            </div>
                          </td>
                          <td className="min-w-0 truncate text-right lg:text-left text-xs text-muted-foreground lg:px-3 lg:py-3.5">
                            {row.className}
                          </td>
                          {([["Total fees", row.billed], ["Paid", row.paid], ["Due", row.due]] as const).map(([title, value]) => (
                            <td key={title} className="min-w-0 tabular-nums lg:px-3 lg:py-3.5">
                              <span className="block text-[11px] text-muted-foreground lg:hidden">{title}</span>
                              <span className={title === "Due" ? "font-bold text-xs sm:text-sm text-foreground" : "text-xs sm:text-sm"}>
                                {money(value)}
                              </span>
                            </td>
                          ))}
                          <td className="min-w-0 lg:px-3 lg:py-3.5">
                            <span className={`inline-flex whitespace-nowrap rounded-full px-2 sm:px-2.5 py-0.5 text-[11px] font-semibold ${color}`}>
                              {label}
                            </span>
                          </td>
                          <td className="col-span-2 min-w-0 lg:pl-3 lg:pr-5 lg:py-3.5 lg:text-right">
                            <Button
                              size="sm"
                              variant={collect ? "default" : "outline"}
                              className={`w-full lg:w-auto h-9 lg:h-8 px-3 sm:px-4 rounded-full text-xs font-semibold cursor-pointer ${
                                collect
                                  ? "bg-[#0D9488] text-white hover:bg-[#0F766E]"
                                  : "border-[#0D9488]/30 text-[#0D9488] hover:bg-[#E6F4F1]/60 dark:text-teal-300 dark:hover:bg-teal-950/40"
                              }`}
                              onClick={() => row.status === "paid" ? setReceipt(row) : onSelectStudent(row)}
                            >
                              {collect ? "Collect Payment" : row.status === "paid" ? "View Receipt" : "View Details"}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-zinc-800 px-4 sm:px-5 py-3 text-xs text-muted-foreground">
                <span className="tabular-nums">
                  Showing <strong className="text-[#0D9488] dark:text-teal-300">{(page - 1) * limit + 1}</strong>–
                  <strong className="text-[#0D9488] dark:text-teal-300">{(page - 1) * limit + data.items.length}</strong> of{" "}
                  <strong className="text-foreground">{data.total}</strong> students
                </span>
                {data.total > limit && (
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-full px-3.5 text-xs font-semibold"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-full px-3.5 text-xs font-semibold"
                      disabled={page * limit >= data.total}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </footer>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!receipt} onOpenChange={open => { if (!open) setReceipt(null); }}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl p-5 sm:p-6 gap-4">
          <DialogTitle className="text-base font-bold">{receipt?.name} · Receipts</DialogTitle>
          {receipt && <StudentFeeHistory studentId={receipt.id} expanded />}
          <Button
            variant="outline"
            className="h-10 rounded-full border-[#0D9488]/30 text-[#0D9488] hover:bg-[#E6F4F1]/60 dark:text-teal-300 dark:hover:bg-teal-950/40 text-xs font-semibold cursor-pointer"
            onClick={() => { if (receipt) onSelectStudent(receipt); setReceipt(null); }}
          >
            View Account
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
