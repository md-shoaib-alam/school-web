"use client";

import { useState, useEffect, useMemo, useCallback, useReducer, useRef } from 'react';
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
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Search, Receipt, Banknote, Eye, Trash2, Printer, CheckCircle2, Calendar as CalendarIcon, CreditCard, Wallet, Coins } from 'lucide-react';
import { toast } from "sonner";
import { undoableDelete } from '@/lib/undo-delete';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useFeeReceipts } from '@/hooks/use-fees';
import { FeeTabHeader } from './config';
import { receiptStatusConfig, paymentMethodIcons } from './config';
import type { FeeReceipt, StudentOption } from './types';
import { format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DataTablePagination } from '@/components/ui/data-table-pagination';
import { Calendar } from '@/components/ui/calendar';
import { useReactToPrint } from 'react-to-print';
import { AdminReceiptTemplate } from './AdminReceiptTemplate';
import { useAppStore } from '@/store/app-store/store';

interface CheckReceiptTabProps {
  canEdit: boolean;
  canDelete: boolean;
}

type State = {
  search: string;
  debouncedSearch: string;
  classFilter: string;
  studentFilter: string;
  fromDate: string;
  toDate: string;
  page: number;
  viewReceipt: FeeReceipt | null;
  deleting: boolean;
};

type Action =
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_DEBOUNCED_SEARCH'; payload: string }
  | { type: 'SET_CLASS_FILTER'; payload: string }
  | { type: 'SET_STUDENT_FILTER'; payload: string }
  | { type: 'SET_FROM_DATE'; payload: string }
  | { type: 'SET_TO_DATE'; payload: string }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'SET_VIEW_RECEIPT'; payload: FeeReceipt | null }
  | { type: 'SET_DELETING'; payload: boolean };

const initialState: State = {
  search: '',
  debouncedSearch: '',
  classFilter: '',
  studentFilter: '',
  fromDate: '',
  toDate: '',
  page: 1,
  viewReceipt: null,
  deleting: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_SEARCH':
      return { ...state, search: action.payload };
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
    case 'SET_VIEW_RECEIPT':
      return { ...state, viewReceipt: action.payload };
    case 'SET_DELETING':
      return { ...state, deleting: action.payload };
    default:
      return state;
  }
}

export function CheckReceiptTab({ canEdit, canDelete }: CheckReceiptTabProps) {
  const queryClient = useQueryClient();
  const currentTenantLogo = useAppStore(store => store.currentTenantLogo);
  const currentTenantName = useAppStore(store => store.currentTenantName);

  // Fetch tenant settings for address and contact details
  const { data: tenantSettings } = useQuery<any>({
    queryKey: ['tenant-settings-receipt'],
    queryFn: async () => {
      const res = await apiFetch('/api/tenant-settings');
      if (!res.ok) return null;
      return res.json();
    }
  });
  
  // State
  const [state, dispatch] = useReducer(reducer, initialState);
  const [isFromCalendarOpen, setIsFromCalendarOpen] = useState(false);
  const [isToCalendarOpen, setIsToCalendarOpen] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const {
    search,
    debouncedSearch,
    classFilter,
    studentFilter,
    fromDate,
    toDate,
    page,
    viewReceipt,
    deleting,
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

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Receipt_${viewReceipt?.receiptNumber || 'print'}`,
  });

  const { data: studentFullDetails } = useQuery<any>({
    queryKey: ['student-full-receipt', viewReceipt?.studentId],
    enabled: !!viewReceipt?.studentId,
    queryFn: async () => {
      const res = await apiFetch(`/api/students/${viewReceipt?.studentId}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    }
  });

  const { data: pendingFees = [] } = useQuery<any[]>({
    queryKey: ['student-pending-fees-receipt', viewReceipt?.studentId],
    enabled: !!viewReceipt?.studentId,
    queryFn: async () => {
      const res = await apiFetch(`/api/fees?studentId=${viewReceipt?.studentId}&status=pending,overdue,partially_paid`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      return data.items || [];
    }
  });

  const remainingAmount = pendingFees?.reduce((sum: number, fee: any) => sum + (fee.amount - fee.paidAmount - fee.concession), 0) || 0;



  const handleDelete = (id: string) => {
    dispatch({ type: 'SET_VIEW_RECEIPT', payload: null });
    undoableDelete({
      queryClient,
      queryKey: ['fee-receipts'],
      id,
      message: 'Receipt deleted!',
      restoreMessage: 'Receipt restored',
      errorMessage: 'Failed to delete receipt',
      onCommit: async () => {
        const res = await apiFetch(`/api/fee-receipts?id=${id}`, { method: 'DELETE' });
        return res.ok;
      },
    });
  };

  const formatReceiptNumber = (num: string) => {
    if (!num) return '';
    const parts = num.split('-');
    if (parts.length >= 3) {
      return `${parts[0]}-...-${parts[parts.length - 1]}`;
    }
    return num.length > 12 ? `${num.slice(0, 6)}...${num.slice(-4)}` : num;
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <FeeTabHeader
        icon={<Receipt className="size-3.5" />}
        title="Check Receipt"
        right={
          <span className="inline-flex items-center h-8 px-3 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-slate-600 dark:text-zinc-300 shadow-2xs tabular-nums">
            {totalItems} receipts
          </span>
        }
      />

      {/* Filters */}
      <div className="grid grid-cols-2 lg:flex lg:flex-row gap-2 sm:gap-2.5 items-center">
        <div className="col-span-2 relative w-full lg:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input 
            placeholder="Search receipt # or student..." 
            className="pl-9.5 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs shadow-2xs" 
            value={search} 
            onChange={e => dispatch({ type: 'SET_SEARCH', payload: e.target.value })} 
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
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 rounded-full border-[#0D9488]/30 bg-[#E6F4F1]/60 text-[#0D9488] hover:bg-[#E6F4F1] gap-1.5 px-3 text-xs font-semibold shrink-0"
                              onClick={() => dispatch({ type: 'SET_VIEW_RECEIPT', payload: r })}
                            >
                              <Printer className="size-3.5" />
                              <span>Print</span>
                            </Button>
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
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-8 rounded-full text-xs text-[#0D9488] hover:bg-[#E6F4F1] bg-[#E6F4F1]/50 border-[#0D9488]/30 gap-1.5 px-3 font-semibold transition-all" 
                              onClick={() => dispatch({ type: 'SET_VIEW_RECEIPT', payload: r })}
                            >
                              <Printer className="size-3.5" />
                              <span>Print</span>
                            </Button>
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
      {/* View Receipt Dialog */}
      <Dialog open={!!viewReceipt} onOpenChange={() => dispatch({ type: 'SET_VIEW_RECEIPT', payload: null })}>
        <DialogContent className="sm:max-w-md rounded-3xl p-5 sm:p-6 gap-4 max-h-[88dvh] overflow-y-auto">
          <DialogHeader className="text-left space-y-1">
            <DialogTitle className="flex items-center gap-2 text-base font-bold text-foreground">
              <span className="grid size-7 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
                <Receipt className="size-4" />
              </span>
              Receipt Details
            </DialogTitle>
            <DialogDescription className="text-xs font-mono">
              Receipt #{viewReceipt?.receiptNumber}
            </DialogDescription>
          </DialogHeader>
          {viewReceipt && (
            <div className="space-y-3.5">
              <div className="bg-[#E6F4F1]/60 dark:bg-teal-950/30 rounded-2xl p-3.5 border border-[#0D9488]/15">
                <div className="grid grid-cols-2 gap-2.5 text-xs sm:text-sm">
                  <div className="min-w-0">
                    <span className="text-muted-foreground block text-[11px]">Student</span>
                    <span className="font-semibold truncate block">{viewReceipt.studentName}</span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-muted-foreground block text-[11px]">Date</span>
                    <span className="font-semibold tabular-nums">{viewReceipt.paidDate}</span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-muted-foreground block text-[11px]">Method</span>
                    <span className="capitalize font-semibold">{viewReceipt.paymentMethod}</span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-muted-foreground block text-[11px] mb-0.5">Status</span>
                    <Badge variant="outline" className={`${(receiptStatusConfig[viewReceipt.status] || receiptStatusConfig.completed).bg} rounded-full border-0 capitalize h-5 text-[11px] font-semibold`}>
                      {viewReceipt.status}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Fee Breakdown</p>
                <div className="divide-y divide-slate-100 dark:divide-zinc-800 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card overflow-hidden">
                  <div className="grid grid-cols-4 gap-2 px-3 py-2 bg-[#E6F4F1]/50 dark:bg-[#0D9488]/10 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                    <span>Category</span><span className="text-right">Amount</span><span className="text-right">Disc.</span><span className="text-right">Paid</span>
                  </div>
                  {viewReceipt.feeItems.map((item) => (
                    <div key={item.feeCategoryName} className="grid grid-cols-4 gap-2 px-3 py-2.5 text-xs items-center">
                      <span className="truncate font-medium">{item.feeCategoryName}</span>
                      <span className="text-right text-muted-foreground tabular-nums">₹{item.amount.toLocaleString()}</span>
                      <span className="text-right text-amber-600 tabular-nums">{item.concession > 0 ? `-₹${item.concession.toLocaleString()}` : '–'}</span>
                      <span className="text-right font-semibold tabular-nums">₹{item.paidAmount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50/80 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 p-3 space-y-1.5">
                <div className="flex justify-between text-muted-foreground text-xs">
                  <span>Subtotal</span>
                  <span className="tabular-nums">₹{viewReceipt.totalAmount.toLocaleString()}</span>
                </div>
                {viewReceipt.concessionTotal > 0 && (
                  <div className="flex justify-between text-amber-600 text-xs">
                    <span>Total Concession</span>
                    <span className="tabular-nums">-₹{viewReceipt.concessionTotal.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline pt-1.5 border-t border-slate-200/70 dark:border-zinc-700/70">
                  <span className="text-sm font-bold">Total Paid</span>
                  <span className="text-lg font-bold text-[#0D9488] dark:text-teal-300 tabular-nums">₹{viewReceipt.paidAmount.toLocaleString()}</span>
                </div>
              </div>

              {viewReceipt.remarks && (
                <div className="rounded-xl bg-muted/60 px-3 py-2">
                  <p className="text-[11px] text-muted-foreground leading-snug">Remarks: {viewReceipt.remarks}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-1">
            <Button variant="outline" className="h-9 rounded-full text-xs font-semibold cursor-pointer" onClick={handlePrint}>
              <Printer className="size-3.5 mr-1.5" />Print
            </Button>
            <Button className="h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold cursor-pointer" onClick={() => dispatch({ type: 'SET_VIEW_RECEIPT', payload: null })}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Hidden Receipt for Printing */}
      <div className="hidden">
        {viewReceipt && (
          <AdminReceiptTemplate 
            ref={printRef}
            receipt={viewReceipt}
            parentName={(viewReceipt as any).parentName || studentFullDetails?.parentName}
            className={(viewReceipt as any).className || studentFullDetails?.className}
            remainingAmount={remainingAmount}
            schoolLogo={currentTenantLogo || undefined}
            schoolName={currentTenantName || undefined}
            schoolAddress={tenantSettings?.address || undefined}
            schoolContact={tenantSettings?.phone || undefined}
          />
        )}
      </div>
    </div>
  );
}
