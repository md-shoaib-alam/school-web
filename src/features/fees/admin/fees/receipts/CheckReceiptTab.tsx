"use client";

import { filterDate } from "../filter-date";
import { useListQuery, useRosterSearch } from "@/hooks/use-url-search";
import { useDebounce } from "@/hooks/use-debounce";
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Search, Receipt, Banknote, Calendar as CalendarIcon } from 'lucide-react';

import { useQuery } from '@tanstack/react-query';
import { allPages } from '@/lib/all-pages';
import { apiFetch } from '@/lib/api';
import { useFeeReceipts } from '@/features/fees/hooks/use-fees';
import { receiptStatusConfig, paymentMethodIcons } from '../config';
import type { StudentOption } from '../types';
import { format, parseISO } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DataTablePagination } from '@/components/ui/data-table-pagination';
import { Calendar } from '@/components/ui/calendar';
import { DocumentPreview } from "./DocumentPreview";

interface CheckReceiptTabProps {
  canEdit: boolean;
  canDelete: boolean;
}

export function CheckReceiptTab({ canEdit, canDelete }: CheckReceiptTabProps) {

  const { search, setSearch, currentPage: page, updateUrlParams: setPage } = useRosterSearch();
  const [params, update] = useListQuery();
  const classFilter = params.get("classId") || "";
  const studentFilter = params.get("studentId") || "";
  const fromDate = filterDate(params.get("fromDate"));
  const toDate = filterDate(params.get("toDate"));
  const debouncedSearch = useDebounce(search, 500);
  const limit = 30;
  const [isFromCalendarOpen, setIsFromCalendarOpen] = useState(false);
  const [isToCalendarOpen, setIsToCalendarOpen] = useState(false);

  const { data, isLoading: loadingReceipts } = useFeeReceipts({
    studentId: studentFilter,
    classId: classFilter,
    search: debouncedSearch,
    fromDate,
    toDate,
    page,
    limit
  });

  const receipts = data?.items || [];
  const totalItems = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  // Fetch classes
  const { data: classes = [] } = useQuery<any[]>({
    queryKey: ['classes-min'],
    queryFn: async () => {
      const res = await apiFetch('/api/classes?mode=min');
      return res.json();
    }
  });

  const { data: filteredStudents = [] } = useQuery({
    queryKey: ['fee-receipt-students', classFilter],
    enabled: !!classFilter,
    queryFn: ({ signal }) => allPages<StudentOption>(
      `/api/students?mode=min&classId=${encodeURIComponent(classFilter)}`, signal
    ),
  });

  const loading = loadingReceipts;

  const formatReceiptNumber = (num: string) => num || '';
  const formatDisplayDate = (dateStr?: string) => {
    if (!dateStr) return "—";
    try {
      return format(parseISO(dateStr), "dd MMM yyyy");
    } catch {
      return dateStr;
    }
  };
  const initialsOf = (name?: string) =>
    (name || "ST")
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Filters */}
      <div className="grid grid-cols-2 lg:flex lg:flex-row gap-2 sm:gap-2.5 items-center">
        <div className="col-span-2 relative w-full lg:flex-1 lg:min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input 
            placeholder="Search receipt # or student..." 
            className="pl-9.5 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs shadow-2xs focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0" 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
        </div>
        <Select value={classFilter} onValueChange={(v) => update({ classId: v === "all" ? "" : v, studentId: "", page: "" })}>
          <SelectTrigger className="w-full lg:w-44 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs"><SelectValue placeholder="Select Class" /></SelectTrigger>
          <SelectContent className="rounded-2xl">
            <SelectItem value="all">All classes</SelectItem>
            {classes.map(c => <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs">{c.name}-{c.section}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select 
          value={studentFilter} 
          onValueChange={(v) => update({ studentId: v === "all" ? "" : v, page: "" })}
          disabled={!classFilter}
        >
          <SelectTrigger className="w-full lg:w-44 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs"><SelectValue placeholder="Select Student" /></SelectTrigger>
          <SelectContent className="rounded-2xl">
            <SelectItem value="all">All students</SelectItem>
            {filteredStudents.map(s => <SelectItem key={s.id} value={s.id} className="rounded-xl text-xs">{s.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Popover open={isFromCalendarOpen} onOpenChange={setIsFromCalendarOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full lg:w-auto lg:min-w-[110px] justify-start text-left font-normal bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 h-9 rounded-full px-3.5 shadow-2xs gap-2">
              <CalendarIcon className="h-3.5 w-3.5 text-brand dark:text-blue-400 shrink-0" />
              <span className="text-xs truncate">{fromDate ? format(parseISO(fromDate), "PP") : "From"}</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 rounded-2xl" align="start">
            <Calendar
              mode="single"
              selected={fromDate ? parseISO(fromDate) : undefined}
              onSelect={(date) => {
                update({ fromDate: date ? format(date, "yyyy-MM-dd") : "", page: "" });
                setIsFromCalendarOpen(false);
              }}
              disabled={(date) => toDate ? date > parseISO(toDate) : false}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        <Popover open={isToCalendarOpen} onOpenChange={setIsToCalendarOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full lg:w-auto lg:min-w-[110px] justify-start text-left font-normal bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 h-9 rounded-full px-3.5 shadow-2xs gap-2">
              <CalendarIcon className="h-3.5 w-3.5 text-brand dark:text-blue-400 shrink-0" />
              <span className="text-xs truncate">{toDate ? format(parseISO(toDate), "PP") : "To"}</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 rounded-2xl" align="start">
            <Calendar
              mode="single"
              selected={toDate ? parseISO(toDate) : undefined}
              onSelect={(date) => {
                update({ toDate: date ? format(date, "yyyy-MM-dd") : "", page: "" });
                setIsToCalendarOpen(false);
              }}
              disabled={(date) => fromDate ? date < parseISO(fromDate) : false}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Table */}
      <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden py-0 gap-0">
        <CardHeader className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-zinc-800 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm sm:text-base font-semibold">Transaction History</CardTitle>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
            {totalItems} receipts
          </span>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={`skeleton-${i}`} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <>
              {/* Mobile 1-per-row Card Grid */}
              <div className="sm:hidden p-3 bg-muted/20">
                {receipts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 px-4 text-center gap-3">
                    <div className="size-12 rounded-full bg-brand/10 ring-8 ring-brand/5 text-brand dark:text-blue-300 flex items-center justify-center">
                      <Receipt className="size-5 stroke-[1.75]" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">No receipts found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {receipts.map(r => {
                      const statusCfg = receiptStatusConfig[r.status] || receiptStatusConfig.completed;
                      const dotColor = r.status === "completed" ? "bg-emerald-500" : r.status === "cancelled" || r.status === "refunded" ? "bg-rose-500" : "bg-amber-500";
                      return (
                        <div key={r.id} className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-3.5 space-y-2.5 shadow-2xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="size-8 rounded-full bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400 flex items-center justify-center font-semibold text-[11px] shrink-0">
                                {initialsOf(r.studentName)}
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-sm text-foreground truncate">{r.studentName}</p>
                                <p className="font-mono text-[11px] font-semibold text-brand dark:text-blue-300 mt-0.5 truncate">{formatReceiptNumber(r.receiptNumber)}</p>
                              </div>
                            </div>
                            <Badge variant="outline" className={`${statusCfg.bg} rounded-full border-0 capitalize text-[10px] font-semibold px-2.5 shrink-0 inline-flex items-center gap-1.5`}>
                              <span className={`size-1.5 rounded-full shrink-0 ${dotColor}`} />
                              {r.status}
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-foreground tabular-nums">₹{r.paidAmount.toLocaleString()}</p>
                              <p className="text-[11px] text-muted-foreground capitalize tabular-nums">{r.paymentMethod} · {formatDisplayDate(r.paidDate)}</p>
                            </div>
                            <DocumentPreview receipt={r} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Desktop Table */}
              <div className="hidden sm:block overflow-x-auto no-scrollbar">
                <Table>
                  <TableHeader className="bg-transparent">
                    <TableRow className="hover:bg-transparent border-b border-slate-100 dark:border-zinc-800">
                      <TableHead className="h-12 pl-5 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Receipt #</TableHead>
                      <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Student</TableHead>
                      <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Amount</TableHead>
                      <TableHead className="hidden md:table-cell h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Method</TableHead>
                      <TableHead className="hidden md:table-cell h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Date</TableHead>
                      <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Status</TableHead>
                      <TableHead className="h-12 w-28 text-right pr-5 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {receipts.length === 0 ? (
                      <TableRow className="hover:bg-transparent">
                        <TableCell colSpan={7} className="py-14 text-center">
                          <div className="flex flex-col items-center justify-center gap-3">
                            <div className="size-14 rounded-full bg-brand/10 ring-8 ring-brand/5 text-brand dark:text-blue-300 flex items-center justify-center">
                              <Receipt className="size-6 stroke-[1.75]" />
                            </div>
                            <p className="text-sm font-semibold text-foreground">No receipts found</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : receipts.map(r => {
                      const statusCfg = receiptStatusConfig[r.status] || receiptStatusConfig.completed;
                      const dotColor = r.status === "completed" ? "bg-emerald-500" : r.status === "cancelled" || r.status === "refunded" ? "bg-rose-500" : "bg-amber-500";
                      return (
                        <TableRow key={r.id} className="border-b border-slate-100 dark:border-zinc-800/80 last:border-none hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                          <TableCell className="pl-5 py-3.5 whitespace-nowrap">
                            <span className="font-mono text-xs font-semibold text-brand dark:text-blue-300" title={r.receiptNumber}>
                              {formatReceiptNumber(r.receiptNumber)}
                            </span>
                          </TableCell>
                          <TableCell className="py-3.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="size-8 rounded-full bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400 flex items-center justify-center font-semibold text-[11px] shrink-0">
                                {initialsOf(r.studentName)}
                              </div>
                              <span className="font-medium text-[13px] text-foreground truncate">{r.studentName}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-semibold py-3.5 tabular-nums whitespace-nowrap">₹{r.paidAmount.toLocaleString()}</TableCell>
                          <TableCell className="hidden md:table-cell py-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              {paymentMethodIcons[r.paymentMethod] || <Banknote className="size-4" />}
                              <span className="text-xs capitalize">{r.paymentMethod}</span>
                            </div>
                          </TableCell>
                          <TableCell className="hidden md:table-cell text-xs text-muted-foreground py-3.5 tabular-nums whitespace-nowrap">
                            {formatDisplayDate(r.paidDate)}
                          </TableCell>
                          <TableCell className="py-3.5">
                            <Badge variant="outline" className={`${statusCfg.bg} rounded-full border-0 capitalize text-[11px] font-medium px-2.5 inline-flex items-center gap-1.5 whitespace-nowrap`}>
                              <span className={`size-1.5 rounded-full shrink-0 ${dotColor}`} />
                              {r.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right pr-5 py-3.5">
                            <DocumentPreview receipt={r} />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

            </>
          )}
        </CardContent>
      </Card>

      {/* Pagination UI */}
      {!loading && totalPages > 1 && (
        <div className="px-1">
          <DataTablePagination
            page={page}
            totalPages={totalPages}
            onPageChange={(p) => setPage(p)}
            summary={`Showing ${(page - 1) * limit + 1} to ${Math.min(page * limit, totalItems)} of ${totalItems}`}
          />
        </div>
      )}
    </div>
  );
}
