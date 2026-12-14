"use client";

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { UserCheck, Search, ChevronRight, DollarSign, CheckCircle2, Loader2, ArrowLeftRight } from 'lucide-react';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useFeeConcessions, useFeeReceipts } from '@/hooks/use-fees';
import { feeStatusConfig, receiptStatusConfig, paymentMethodIcons, FeeTabHeader } from './config';
import type { StudentOption, ClassOption, FeeItem, FeeReceipt, FeeConcession } from './types';
import { useEffect, useRef, useCallback } from 'react';
import { useDebounce } from '@/hooks/use-debounce';

export function FeeStatusTab() {
  const [classFilter, setClassFilter] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const debouncedSearch = useDebounce(studentSearch, 500);
  const [selectedStudent, setSelectedStudent] = useState<StudentOption | null>(null);

  const { 
    data: studentsInfiniteData, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage, 
    isLoading: loadingStudents 
  } = useInfiniteQuery({
    queryKey: ['students-infinite', classFilter, debouncedSearch],
    initialPageParam: 1,
    queryFn: async ({ pageParam = 1 }) => {
      const queryParams = new URLSearchParams({
        page: pageParam.toString(),
        limit: '40',
        ...(classFilter && { classId: classFilter }),
        ...(debouncedSearch && { search: debouncedSearch })
      });
      const res = await apiFetch(`/api/students?${queryParams.toString()}`);
      return res.json();
    },
    getNextPageParam: (lastPage) => {
      const currentPage = Number(lastPage.page);
      const totalPages = Number(lastPage.totalPages);
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    enabled: !!classFilter
  });

  const students = useMemo(() => 
    studentsInfiniteData?.pages.flatMap(page => page.items) || [], 
    [studentsInfiniteData]
  );

  const observer = useRef<IntersectionObserver | null>(null);
  const lastStudentElementRef = useCallback((node: HTMLButtonElement | null) => {
    if (isFetchingNextPage) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasNextPage) {
        fetchNextPage();
      }
    });
    if (node) observer.current.observe(node);
  }, [isFetchingNextPage, hasNextPage, fetchNextPage]);

  const { data: classes = [] } = useQuery<ClassOption[]>({
    queryKey: ['classes'],
    queryFn: async () => {
      const res = await apiFetch('/api/classes?mode=min');
      return res.json();
    }
  });

  const { data: feeData, isLoading: loadingFees } = useQuery<{ items: FeeItem[] }>({
    queryKey: ['fees', selectedStudent?.id],
    enabled: !!selectedStudent,
    queryFn: async () => {
      const res = await apiFetch(`/api/fees?studentId=${selectedStudent?.id}`);
      return res.json();
    }
  });
  const fees = feeData?.items || [];

  const { data: receiptsData, isLoading: loadingReceipts } = useQuery<{ items: FeeReceipt[] }>({
    queryKey: ['fee-receipts', selectedStudent?.id],
    enabled: !!selectedStudent,
    queryFn: async () => {
      const res = await apiFetch(`/api/fee-receipts?studentId=${selectedStudent?.id}`);
      return res.json();
    }
  });
  const receipts = receiptsData?.items || [];

  const { data: concessions = [], isLoading: loadingConcessions } = useFeeConcessions(selectedStudent?.id);

  const loading = loadingFees || loadingReceipts || loadingConcessions;

  const handleSelectStudent = (student: StudentOption) => {
    setSelectedStudent(student);
  };

  const totalFees = fees.reduce((s, f) => s + f.amount, 0);
  const totalPaid = fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.paidAmount, 0);
  const totalConcessions = fees.reduce((s, f) => s + f.concession, 0);
  const totalPending = fees.filter(f => f.status === 'pending' || f.status === 'overdue' || f.status === 'partially_paid').reduce((s, f) => s + (f.amount - f.concession - f.paidAmount), 0);
  const totalOverdue = fees.filter(f => f.status === 'overdue').reduce((s, f) => s + (f.amount - f.concession - f.paidAmount), 0);
  const payPercentage = totalFees > 0 ? Math.round((totalPaid / totalFees) * 100) : 0;

  return (
    <div className="space-y-2.5 sm:space-y-4 h-[calc(100dvh-9rem)] lg:h-[calc(100vh-6rem)] flex flex-col overflow-hidden">
      <FeeTabHeader
        icon={<UserCheck className="size-3.5" />}
        title="Fee Status"
        right={
          selectedStudent ? (
            <Button
              variant="outline"
              size="sm"
              className="h-9 px-3.5 rounded-full text-xs font-semibold border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-[#E6F4F1]/60 hover:text-[#0F766E] hover:border-[#0D9488]/30 shadow-2xs gap-1.5 cursor-pointer"
              onClick={() => setSelectedStudent(null)}
            >
              <ArrowLeftRight className="size-3.5 text-[#0D9488]" />
              <span>Change Student</span>
            </Button>
          ) : undefined
        }
      />
      {!selectedStudent ? (
        /* Student Search */
        <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex-1 flex flex-col overflow-hidden py-0 gap-0">
          <CardHeader className="shrink-0 p-4 sm:p-5 pb-3">
            <CardTitle className="text-sm sm:text-base flex items-center gap-2"><UserCheck className="size-4.5 text-[#0D9488]" />Select Student</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 flex-1 flex flex-col overflow-hidden px-4 sm:px-5 pb-4 sm:pb-5">
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-2.5 shrink-0">
              <Select value={classFilter} onValueChange={v => { setClassFilter(v); setStudentSearch(''); }}>
                <SelectTrigger className="w-full sm:w-48 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs"><SelectValue placeholder="Select Class..." /></SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {classes.map(c => <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs">{c.name}-{c.section}</SelectItem>)}
                </SelectContent>
              </Select>
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input placeholder="Search by name..." className="pl-9.5 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs sm:text-sm shadow-2xs" value={studentSearch} onChange={e => setStudentSearch(e.target.value)} />
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain rounded-2xl border border-slate-200/80 dark:border-zinc-800">
              <div className="divide-y">
                {!classFilter ? (
                  <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center h-48 select-none">
                    <UserCheck className="size-10 mb-2 text-[#0D9488]/40" />
                    <p className="font-semibold text-sm text-foreground">Select a Class</p>
                    <p className="text-xs opacity-70 mt-1 max-w-xs mx-auto">Choose a class above to view students.</p>
                  </div>
                ) : loadingStudents ? (
                  <div className="p-8 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
                    <Loader2 className="size-6 animate-spin text-[#0D9488]" />
                    <p className="text-xs">Fetching class students...</p>
                  </div>
                ) : students.length === 0 ? (
                  <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center h-48 select-none">
                    <UserCheck className="size-10 mb-2 opacity-30" />
                    <p className="font-semibold text-sm">No Students Found</p>
                    <p className="text-xs opacity-70 mt-1">There are no students enrolled in this class matching your query.</p>
                  </div>
                ) : (
                  <>
                    {students.map((s, index) => {
                      if (!s) return null;
                      return (
                        <button 
                          key={s.id || index} 
                          ref={index === students.length - 1 ? lastStudentElementRef : null}
                          type="button" 
                          className="w-full flex items-center gap-3 p-3 hover:bg-[#E6F4F1]/40 dark:hover:bg-teal-950/20 transition-colors text-left" 
                          onClick={() => handleSelectStudent(s)}
                        >
                        <div className="size-9 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center text-xs font-semibold shrink-0">
                          {(s?.name || 'S').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{s?.name || 'Student'}</p>
                          <p className="text-xs text-muted-foreground">{s?.className || 'Class'} • {s?.phone || 'No phone'}</p>
                        </div>
                        <ChevronRight className="size-4 text-muted-foreground shrink-0" />
                        </button>
                      );
                    })}
                    {isFetchingNextPage && (
                      <div className="p-4 flex items-center justify-center text-muted-foreground gap-2">
                        <Loader2 className="size-4 animate-spin" />
                        <span className="text-xs font-medium">Loading more students...</span>
                      </div>
                    )}
                    {!hasNextPage && students.length > 0 && (
                      <div className="p-4 text-center text-[10px] text-muted-foreground font-medium uppercase tracking-wider opacity-50">
                        End of student list
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="flex-1 overflow-y-auto -mx-4 px-4 scrollbar-hide">
          <div className="space-y-4 pb-8">
            {/* Student Header */}
            <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs">
              <CardContent className="p-3.5 sm:p-4 flex items-center gap-3 sm:gap-4">
                <div className="size-11 sm:size-12 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center text-sm sm:text-base font-bold shrink-0">
                  {selectedStudent.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-foreground truncate">{selectedStudent.name}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground truncate">{selectedStudent.className} • {selectedStudent.phone || 'No phone'}</p>
                </div>
              </CardContent>
            </Card>

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-18 w-full rounded-2xl" />)}</div>
            ) : (
              <>
                {/* Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
                  <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
                    <CardContent className="px-3.5 py-3 flex flex-col gap-1">
                      <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-slate-400 shrink-0" />
                        Total Fees
                      </span>
                      <p className="text-base sm:text-lg font-bold text-foreground tabular-nums">₹{totalFees.toLocaleString()}</p>
                    </CardContent>
                  </Card>
                  <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
                    <CardContent className="px-3.5 py-3 flex flex-col gap-1">
                      <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-emerald-500 shrink-0" />
                        Paid
                      </span>
                      <p className="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">₹{totalPaid.toLocaleString()}</p>
                    </CardContent>
                  </Card>
                  <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
                    <CardContent className="px-3.5 py-3 flex flex-col gap-1">
                      <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-amber-500 shrink-0" />
                        Pending
                      </span>
                      <p className="text-base sm:text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">₹{totalPending.toLocaleString()}</p>
                    </CardContent>
                  </Card>
                  <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
                    <CardContent className="px-3.5 py-3 flex flex-col gap-1">
                      <span className="text-[11px] font-medium text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-rose-500 shrink-0" />
                        Overdue
                      </span>
                      <p className="text-base sm:text-lg font-bold text-rose-600 dark:text-rose-400 tabular-nums">₹{totalOverdue.toLocaleString()}</p>
                    </CardContent>
                  </Card>
                  <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs col-span-2 sm:col-span-1">
                    <CardContent className="px-3.5 py-3 flex flex-col gap-1">
                      <span className="text-[11px] font-medium text-violet-700 dark:text-violet-400 flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-violet-500 shrink-0" />
                        Concessions
                      </span>
                      <p className="text-base sm:text-lg font-bold text-violet-600 dark:text-violet-400 tabular-nums">₹{totalConcessions.toLocaleString()}</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Fee Breakdown */}
              <Card className="py-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden">
                <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
                  <CardTitle className="text-sm sm:text-base">Fee Breakdown</CardTitle>
                  <CardDescription className="text-xs">{fees.length} fee item(s)</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  {fees.length === 0 ? (
                    <div className="p-12 text-center text-muted-foreground">
                      <DollarSign className="size-10 mx-auto mb-2 opacity-30" /><p>No fee records found</p>
                    </div>
                  ) : (
                    <>
                      {/* Mobile 1-per-row Card Grid */}
                      <div className="sm:hidden p-2.5 grid grid-cols-1 gap-2.5 bg-slate-50/40 dark:bg-zinc-950/30">
                        {fees.map(fee => {
                          const cfg = feeStatusConfig[fee.status] || feeStatusConfig.pending;
                          const payable = fee.amount - fee.concession;
                          return (
                            <div key={fee.id} className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2 shadow-2xs">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="font-semibold text-sm text-foreground truncate">{fee.feeCategoryName || fee.type}</p>
                                  <p className="text-[11px] text-muted-foreground mt-0.5">Due: {fee.dueDate}</p>
                                </div>
                                <Badge variant="outline" className={`${cfg.bg} rounded-full text-[10px] font-semibold capitalize shrink-0`}>
                                  {cfg.icon}
                                  <span className="ml-1">{fee.status}</span>
                                </Badge>
                              </div>
                              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800/80 text-center">
                                <div>
                                  <p className="text-[10px] text-muted-foreground uppercase">Payable</p>
                                  <p className="text-xs font-bold tabular-nums">₹{payable.toLocaleString()}</p>
                                </div>
                                <div>
                                  <p className="text-[10px] text-muted-foreground uppercase">Paid</p>
                                  <p className="text-xs font-bold text-[#0D9488] tabular-nums">₹{fee.paidAmount.toLocaleString()}</p>
                                </div>
                                <div>
                                  <p className="text-[10px] text-muted-foreground uppercase">Discount</p>
                                  <p className="text-xs font-semibold text-amber-600 tabular-nums">{fee.concession > 0 ? `-₹${fee.concession.toLocaleString()}` : '–'}</p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Desktop Table */}
                      <div className="hidden sm:block overflow-x-auto">
                      <Table>
                        <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40">
                          <TableRow>
                            <TableHead className="pl-5 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Category</TableHead>
                            <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Total</TableHead>
                            <TableHead className="hidden md:table-cell text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Concession</TableHead>
                            <TableHead className="hidden md:table-cell text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Payable</TableHead>
                            <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Paid</TableHead>
                            <TableHead className="hidden lg:table-cell text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Due Date</TableHead>
                            <TableHead className="pr-5 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {fees.map(fee => {
                            const cfg = feeStatusConfig[fee.status] || feeStatusConfig.pending;
                            const payable = fee.amount - fee.concession;
                            return (
                              <TableRow key={fee.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                                <TableCell className="pl-5 font-medium text-sm">{fee.feeCategoryName || fee.type}</TableCell>
                                <TableCell className="text-sm tabular-nums">₹{fee.amount.toLocaleString()}</TableCell>
                                <TableCell className="hidden md:table-cell text-sm text-amber-600 tabular-nums">{fee.concession > 0 ? `-₹${fee.concession.toLocaleString()}` : '–'}</TableCell>
                                <TableCell className="hidden md:table-cell text-sm font-medium tabular-nums">₹{payable.toLocaleString()}</TableCell>
                                <TableCell className="text-sm text-[#0D9488] font-medium tabular-nums">₹{fee.paidAmount.toLocaleString()}</TableCell>
                                <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{fee.dueDate}</TableCell>
                                <TableCell className="pr-5">
                                  <Badge variant="outline" className={`${cfg.bg} rounded-full font-medium capitalize`}>
                                    {cfg.icon}
                                    <span className="ml-1">{fee.status}</span>
                                  </Badge>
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

              {/* Recent Payments */}
              {receipts.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Recent Payments</CardTitle>
                    <CardDescription>{receipts.length} receipt(s)</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y">
                      {receipts.slice(0, 5).map(r => (
                        <div key={r.id} className="flex items-center gap-3 p-3 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/20 transition-colors">
                          <div className="size-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                            {paymentMethodIcons[r.paymentMethod] || <DollarSign className="size-5" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-mono text-xs font-semibold">{r.receiptNumber}</p>
                            <p className="text-xs text-muted-foreground">{r.paidDate} • {r.paymentMethod}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-sm text-emerald-600 dark:text-emerald-400">₹{r.paidAmount.toLocaleString()}</p>
                            <Badge variant="outline" className={`${(receiptStatusConfig[r.status] || receiptStatusConfig.completed).bg} border-0 text-xs capitalize`}>{r.status}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
          </div>
        </div>
      )}
    </div>
  );
}
