"use client";

import { useUrlSearch } from "@/hooks/use-url-search";
import { useState, useEffect, useReducer } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { apiFetch } from '@/lib/api';
import { useFeeReceipts } from '@/features/fees/hooks/use-fees';
import { receiptStatusConfig, paymentMethodIcons } from '../config';
import type { StudentOption } from '../types';
import { format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DataTablePagination } from '@/components/ui/data-table-pagination';
import { Calendar } from '@/components/ui/calendar';
import { DocumentPreview } from "./DocumentPreview";

interface CheckReceiptTabProps {
  canEdit: boolean;
  canDelete: boolean;
}

type State = {
  debouncedSearch: string;
  classFilter: string;
  studentFilter: string;
  fromDate: string;
  toDate: string;
  page: number;
};

type Action =
  | { type: 'SET_DEBOUNCED_SEARCH'; payload: string }
  | { type: 'SET_CLASS_FILTER'; payload: string }
  | { type: 'SET_STUDENT_FILTER'; payload: string }
  | { type: 'SET_FROM_DATE'; payload: string }
  | { type: 'SET_TO_DATE'; payload: string }
  | { type: 'SET_PAGE'; payload: number };

const initialState: State = {
  debouncedSearch: '',
  classFilter: '',
  studentFilter: '',
  fromDate: '',
  toDate: '',
  page: 1,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_DEBOUNCED_SEARCH':
      return { ...state, debouncedSearch: action.payload, page: 1 };
    case 'SET_CLASS_FILTER':
      return { ...state, classFilter: action.payload, studentFilter: '', page: 1 };
    case 'SET_STUDENT_FILTER':
      return { ...state, studentFilter: action.payload, page: 1 };
    case 'SET_FROM_DATE':
      return { ...state, fromDate: action.payload, page: 1 };
    case 'SET_TO_DATE':
      return { ...state, toDate: action.payload, page: 1 };
    case 'SET_PAGE':
      return { ...state, page: action.payload };
    default:
      return state;
  }
}

export function CheckReceiptTab({ canEdit, canDelete }: CheckReceiptTabProps) {

  const [search, setSearch] = useUrlSearch();
  // State
  const [state, dispatch] = useReducer(reducer, initialState);
  const [isFromCalendarOpen, setIsFromCalendarOpen] = useState(false);
  const [isToCalendarOpen, setIsToCalendarOpen] = useState(false);

  const {
    debouncedSearch,
    classFilter,
    studentFilter,
    fromDate,
    toDate,
    page,
  } = state;

  const limit = 30;

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch({ type: 'SET_DEBOUNCED_SEARCH', payload: search });
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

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

  const { data: studentsData, isLoading: loadingStudents } = useQuery<{ items: StudentOption[] }>({
    queryKey: ['students-min', classFilter],
    enabled: !!classFilter,
    queryFn: async () => {
      const res = await apiFetch(`/api/students?mode=min&classId=${classFilter}`);
      return res.json();
    }
  });
  const filteredStudents = studentsData?.items || [];

  const loading = loadingReceipts;

  const formatReceiptNumber = (num: string) => num || '';

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Filters */}
      <div className="grid grid-cols-2 lg:flex lg:flex-row gap-2 sm:gap-2.5 items-center">
        <div className="col-span-2 relative w-full lg:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input 
            placeholder="Search receipt # or student..." 
            className="pl-9.5 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs shadow-2xs" 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
        </div>
        <Select value={classFilter} onValueChange={(v) => dispatch({ type: 'SET_CLASS_FILTER', payload: v })}>
          <SelectTrigger className="w-full lg:w-44 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs"><SelectValue placeholder="Select Class" /></SelectTrigger>
          <SelectContent className="rounded-2xl">
            {classes.map(c => <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs">{c.name}-{c.section}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select 
          value={studentFilter} 
          onValueChange={(v) => dispatch({ type: 'SET_STUDENT_FILTER', payload: v })}
          disabled={!classFilter}
        >
          <SelectTrigger className="w-full lg:w-44 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs"><SelectValue placeholder="Select Student" /></SelectTrigger>
          <SelectContent className="rounded-2xl">
            {filteredStudents.map(s => <SelectItem key={s.id} value={s.id} className="rounded-xl text-xs">{s.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Popover open={isFromCalendarOpen} onOpenChange={setIsFromCalendarOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full lg:w-36 justify-start text-left font-normal bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 h-9 rounded-full px-3.5 shadow-2xs">
              <CalendarIcon className="mr-2 h-3.5 w-3.5 text-[#0D9488] shrink-0" />
              <span className="text-xs truncate">{fromDate ? format(new Date(fromDate), "PP") : "From"}</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 rounded-2xl" align="start">
            <Calendar
              mode="single"
              selected={fromDate ? new Date(fromDate) : undefined}
              onSelect={(date) => {
                dispatch({ type: 'SET_FROM_DATE', payload: date ? format(date, "yyyy-MM-dd") : '' });
                setIsFromCalendarOpen(false);
              }}
              disabled={(date) => toDate ? date > new Date(toDate) : false}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        <Popover open={isToCalendarOpen} onOpenChange={setIsToCalendarOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full lg:w-36 justify-start text-left font-normal bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 h-9 rounded-full px-3.5 shadow-2xs">
              <CalendarIcon className="mr-2 h-3.5 w-3.5 text-[#0D9488] shrink-0" />
              <span className="text-xs truncate">{toDate ? format(new Date(toDate), "PP") : "To"}</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 rounded-2xl" align="start">
            <Calendar
              mode="single"
              selected={toDate ? new Date(toDate) : undefined}
              onSelect={(date) => {
                dispatch({ type: 'SET_TO_DATE', payload: date ? format(date, "yyyy-MM-dd") : '' });
                setIsToCalendarOpen(false);
              }}
              disabled={(date) => fromDate ? date < new Date(fromDate) : false}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Table */}
      <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden py-0 gap-0">
        <CardHeader className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-zinc-800 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm sm:text-base font-semibold">Transaction History</CardTitle>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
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
              <div className="sm:hidden p-2.5 bg-slate-50/40 dark:bg-zinc-950/30">
                {receipts.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Receipt className="size-10 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No receipts found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {receipts.map(r => {
                      const statusCfg = receiptStatusConfig[r.status] || receiptStatusConfig.completed;
                      return (
                        <div key={r.id} className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2.5 shadow-2xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-semibold text-sm text-foreground truncate">{r.studentName}</p>
                              <p className="font-mono text-[11px] font-semibold text-[#0D9488] mt-0.5">{formatReceiptNumber(r.receiptNumber)}</p>
                            </div>
                            <Badge variant="outline" className={`${statusCfg.bg} rounded-full border-0 capitalize text-[10px] font-semibold px-2.5 shrink-0`}>
                              {r.status}
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80">
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-foreground tabular-nums">₹{r.paidAmount.toLocaleString()}</p>
                              <p className="text-[11px] text-muted-foreground capitalize">{r.paymentMethod} · {r.paidDate}</p>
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
              <div className="hidden sm:block overflow-x-auto scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800 scrollbar-track-transparent scroll-smooth">
                <Table>
                  <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40">
                    <TableRow>
                      <TableHead className="w-[120px] pl-5 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Receipt #</TableHead>
                      <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Student</TableHead>
                      <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Amount</TableHead>
                      <TableHead className="hidden md:table-cell text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Method</TableHead>
                      <TableHead className="hidden md:table-cell text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Date</TableHead>
                      <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Status</TableHead>
                      <TableHead className="w-24 text-center text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {receipts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                          <Receipt className="size-10 mx-auto mb-2 opacity-30" /><p>No receipts found</p>
                        </TableCell>
                      </TableRow>
                    ) : receipts.map(r => {
                      const statusCfg = receiptStatusConfig[r.status] || receiptStatusConfig.completed;
                      return (
                        <TableRow key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                          <TableCell className="pl-5 py-3.5">
                            <span className="font-mono text-xs font-semibold text-[#0D9488] dark:text-teal-300" title={r.receiptNumber}>
                              {formatReceiptNumber(r.receiptNumber)}
                            </span>
                          </TableCell>
                          <TableCell className="font-medium text-sm py-3.5">{r.studentName}</TableCell>
                          <TableCell className="font-semibold py-3.5 tabular-nums">₹{r.paidAmount.toLocaleString()}</TableCell>
                          <TableCell className="hidden md:table-cell py-3.5">
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              {paymentMethodIcons[r.paymentMethod] || <Banknote className="size-4" />}
                              <span className="text-xs capitalize">{r.paymentMethod}</span>
                            </div>
                          </TableCell>
                          <TableCell className="hidden md:table-cell text-xs text-muted-foreground py-3.5">{r.paidDate}</TableCell>
                          <TableCell className="py-3.5"><Badge variant="outline" className={`${statusCfg.bg} rounded-full border-0 capitalize text-[10px] px-2.5`}>{r.status}</Badge></TableCell>
                          <TableCell className="text-center py-3.5">
                            <DocumentPreview receipt={r} />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination UI */}
              <DataTablePagination
                page={page}
                totalPages={totalPages}
                onPageChange={(p) => dispatch({ type: 'SET_PAGE', payload: p })}
                summary={`Showing ${(page - 1) * limit + 1} to ${Math.min(page * limit, totalItems)} of ${totalItems}`}
              />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
