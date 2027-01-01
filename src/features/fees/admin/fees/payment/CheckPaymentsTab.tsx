"use client";

import { DocumentPreview } from "../receipts/DocumentPreview";
import { filterDate } from "../filter-date";
import { useListQuery, useUrlSearch } from "@/hooks/use-url-search";
import { HighlightText } from "@/components/shared/highlight-text";
import { useMemo, useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/shared/error-state';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import {
  Popover, PopoverContent, PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Search, IndianRupee, TrendingUp, Percent, Eye, Calendar as CalendarIcon, X, BarChart3, ArrowLeft, ChevronRight } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useQuery } from '@tanstack/react-query';
import { allPages } from '@/lib/all-pages';
import { paymentMethodConfig, receiptStatusConfig } from '../config';
import type { FeeReceipt } from '../types';

export function CheckPaymentsTab() {
  const [search, setSearch] = useUrlSearch();
  const { data: payments = [], isLoading: loading, isError, refetch } = useQuery({
    queryKey: ['fee-receipts', 'payment-history'],
    queryFn: ({ signal }) => allPages<FeeReceipt>('/api/fee-receipts', signal),
  });
  
  const [params, update] = useListQuery();
  const methodFilter = params.get("method") || "all";
  const dateFilter = params.get("period") || "today";
  const fromDate = dateFilter === "custom" ? filterDate(params.get("fromDate")) : "";
  const toDate = dateFilter === "custom" ? filterDate(params.get("toDate")) : "";
  const paymentId = params.get("paymentId");
  const selectedPayment = paymentId ? payments.find(p => p.id === paymentId && p.studentId === params.get("studentId")) : undefined;
  const openPayment = (p: FeeReceipt) => update({ paymentId: p.id, studentId: p.studentId }, true);
  const closePayment = () => update({ paymentId: "", studentId: "" });
  const [showDetails, setShowDetails] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [isFromCalendarOpen, setIsFromCalendarOpen] = useState(false);
  const [isToCalendarOpen, setIsToCalendarOpen] = useState(false);

  const filtered = useMemo(() => {
    if (!Array.isArray(payments)) return [];
    return payments.filter(p => {
      const matchSearch = search === '' || p.studentName.toLowerCase().includes(search.toLowerCase()) || p.receiptNumber.toLowerCase().includes(search.toLowerCase());
      const matchMethod = methodFilter === 'all' || p.paymentMethod === methodFilter;
      const matchDateRange = (fromDate === '' || p.paidDate >= fromDate) && (toDate === '' || p.paidDate <= toDate);
      let matchDatePreset = true;
      
      const getLocalDateString = (d: Date) => {
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
      };

      const todayStr = getLocalDateString(new Date());

      if (dateFilter === 'today') {
        // Compare with local date format string (YYYY-MM-DD)
        matchDatePreset = p.paidDate.slice(0, 10) === todayStr;
      } else if (dateFilter === 'week') {
        const today = new Date();
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        const weekAgoStr = getLocalDateString(weekAgo);
        matchDatePreset = p.paidDate.slice(0, 10) >= weekAgoStr;
      } else if (dateFilter === 'month') {
        const today = new Date();
        const monthAgo = new Date(today);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        const monthAgoStr = getLocalDateString(monthAgo);
        matchDatePreset = p.paidDate.slice(0, 10) >= monthAgoStr;
      }
      return matchSearch && matchMethod && matchDateRange && matchDatePreset;
    });
  }, [payments, search, methodFilter, dateFilter, fromDate, toDate]);

  const totalPaid = filtered.reduce((s, p) => s + p.paidAmount, 0);
  const totalConcessions = filtered.reduce((s, p) => s + p.concessionTotal, 0);
  const totalOriginal = filtered.reduce((s, p) => s + p.totalAmount, 0);
  const avgPayment = filtered.length > 0 ? totalPaid / filtered.length : 0;

  const methodDistribution = useMemo(() => {
    const dist: Record<string, { count: number; total: number }> = {};
    filtered.forEach(p => {
      if (!dist[p.paymentMethod]) dist[p.paymentMethod] = { count: 0, total: 0 };
      dist[p.paymentMethod].count++;
      dist[p.paymentMethod].total += p.paidAmount;
    });
    return dist;
  }, [filtered]);

  const dailyTotals = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    filtered.forEach(p => {
      const existing = map.get(p.paidDate) || { count: 0, total: 0 };
      existing.count++;
      existing.total += p.paidAmount;
      map.set(p.paidDate, existing);
    });
    return Array.from(map.entries()).sort(([a], [b]) => b.localeCompare(a)).slice(0, 10);
  }, [filtered]);

  const summaryCards = [
    { 
      label: 'Total Payments', 
      amount: totalPaid, 
      icon: <IndianRupee className="size-4" />, 
      color: 'emerald',
      subtext: `${filtered.length} transactions`
    },
    { 
      label: 'Total Original', 
      amount: totalOriginal, 
      icon: <IndianRupee className="size-4" />, 
      color: 'amber',
      subtext: 'Before concessions'
    },
    { 
      label: 'Concessions Given', 
      amount: totalConcessions, 
      icon: <Percent className="size-4" />, 
      color: 'violet',
      subtext: 'Total discounts'
    },
    { 
      label: 'Avg. Payment', 
      amount: avgPayment, 
      icon: <TrendingUp className="size-4" />, 
      color: 'blue',
      subtext: 'Average per txn'
    },
  ];

  if (isError) return <ErrorState title="Unable to load payments" message="Please try again in a moment." onRetry={() => refetch()} retryLabel="Retry" />;
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Summary Cards */}
      {loading ? (
        <div className="space-y-3">
          <Card className="rounded-2xl border bg-card p-5 space-y-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-32" />
          </Card>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Mobile (< sm): Compact Total Payments + Capsules, or 4-card Slider in Details */}
          <div className="sm:hidden space-y-3">
          {!showDetails ? (
            <>
              {/* Main Card (Total Payments) */}
              {summaryCards.slice(0, 1).map(card => (
                <Card key={card.label} className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex flex-col justify-between shadow-2xs gap-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground font-medium">{card.label}</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowDetails(true)}
                      className="h-7 px-2.5 rounded-full text-[11px] font-semibold border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-brand/10 hover:text-brand hover:border-brand/30 shadow-2xs gap-1 cursor-pointer"
                    >
                      <BarChart3 className="size-3 text-brand dark:text-blue-400" />
                      <span>Details</span>
                    </Button>
                  </div>
                  <span className="mt-2 text-2xl font-bold block tracking-tight tabular-nums text-emerald-600 dark:text-emerald-400">
                    ₹{Math.round(card.amount).toLocaleString()}
                  </span>
                  <span className="mt-2 text-[11px] text-muted-foreground font-medium">
                    {card.subtext}
                  </span>
                </Card>
              ))}

              {/* Main Page: Payment Method Capsules below Total Payments */}
              {Object.keys(methodDistribution).length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {Object.entries(methodDistribution).map(([method, data]) => {
                    const cfg = paymentMethodConfig[method] || paymentMethodConfig.cash;
                    const isSelected = methodFilter === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => update({ method: isSelected ? "" : method })}
                        className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer shadow-2xs ${
                          isSelected
                            ? 'border-brand bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300'
                            : 'border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-foreground hover:border-brand/40'
                        }`}
                      >
                        <span className={`size-5 rounded-full flex items-center justify-center shrink-0 ${cfg.color}`}>
                          {cfg.icon}
                        </span>
                        <span className="capitalize">{method}</span>
                        <span className="text-[11px] text-muted-foreground font-medium tabular-nums">
                          {data.count} × ₹{data.total.toLocaleString()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            /* Mobile Detail View: All 4 cards in one horizontal sliding row (1 full card at a time) */
            <div className="space-y-2">
              <div
                ref={sliderRef}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  if (el.clientWidth > 0) {
                    const idx = Math.round(el.scrollLeft / el.clientWidth);
                    setActiveSlide(Math.max(0, Math.min(summaryCards.length - 1, idx)));
                  }
                }}
                className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 no-scrollbar"
              >
              {summaryCards.map((card) => (
                <Card key={card.label} className="w-full snap-center shrink-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex flex-col justify-between shadow-2xs gap-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground font-medium">{card.label}</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowDetails(false)}
                      className="h-7 px-2.5 rounded-full text-[11px] font-semibold border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-brand/10 hover:text-brand hover:border-brand/30 shadow-2xs gap-1 cursor-pointer"
                    >
                      <ArrowLeft className="size-3 text-brand dark:text-blue-400" />
                      <span>Hide</span>
                    </Button>
                  </div>
                  <span className={`mt-2 text-2xl font-bold block tracking-tight tabular-nums ${card.color === 'emerald' ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'}`}>
                    ₹{Math.round(card.amount).toLocaleString()}
                  </span>
                  <span className="mt-2 text-[11px] text-muted-foreground font-medium">
                    {card.subtext}
                  </span>
                </Card>
              ))}
              </div>
              <div className="flex items-center justify-center gap-1.5">
                {summaryCards.map((card, i) => (
                  <button
                    key={card.label}
                    type="button"
                    aria-label={`View ${card.label}`}
                    onClick={() => {
                      const el = sliderRef.current;
                      if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
                    }}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      activeSlide === i ? 'w-4 bg-brand' : 'w-1.5 bg-slate-300 dark:bg-zinc-700'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
          </div>

          {/* Desktop (>= sm): Clean 4-column summary cards */}
          <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {summaryCards.map((card) => (
              <Card key={card.label} className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3.5 flex flex-col justify-between shadow-2xs gap-0">
                <span className="text-xs text-muted-foreground font-medium">{card.label}</span>
                <span className={`mt-1.5 text-2xl font-bold block tracking-tight tabular-nums ${card.color === 'emerald' ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'}`}>
                  ₹{Math.round(card.amount).toLocaleString()}
                </span>
                <span className="mt-1.5 text-[11px] text-muted-foreground">
                  {card.subtext}
                </span>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Payment Method Distribution (Desktop always; Mobile in Detail View) */}
      {Object.keys(methodDistribution).length > 0 && (
        <Card className={`${showDetails ? 'block' : 'hidden sm:block'} py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden`}>
          <div className="px-4 py-2.5 sm:px-5 sm:py-3 border-b border-slate-100 dark:border-zinc-800">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Payment Method Distribution</h3>
          </div>
          <CardContent className="p-0 sm:p-4">
            {/* Mobile Clean Rows (< sm) */}
            <div className="sm:hidden divide-y divide-slate-100 dark:divide-zinc-800/80">
              {Object.entries(methodDistribution).map(([method, data]) => {
                const cfg = paymentMethodConfig[method] || paymentMethodConfig.cash;
                return (
                  <div key={method} className="px-4 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${cfg.color}`}>
                        {cfg.icon}
                      </div>
                      <span className="text-sm font-semibold text-foreground capitalize truncate">{method}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">₹{data.total.toLocaleString()}</span>
                      <span className="text-[11px] text-muted-foreground ml-1.5 tabular-nums">({data.count} txns)</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Grid (>= sm) */}
            <div className="hidden sm:grid sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {Object.entries(methodDistribution).map(([method, data]) => {
                const cfg = paymentMethodConfig[method] || paymentMethodConfig.cash;
                return (
                  <div key={method} className="group flex items-center gap-2.5 p-2.5 rounded-xl border border-border/80 bg-muted/30 hover:border-brand/30 transition-colors">
                    <div className={`size-9 rounded-lg flex items-center justify-center shrink-0 ${cfg.color}`}>
                      {cfg.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground capitalize truncate">{method}</p>
                      <p className="text-[11px] font-medium text-muted-foreground tabular-nums truncate">
                        {data.count} × ₹{data.total.toLocaleString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-2 sm:gap-2.5 items-stretch lg:items-center flex-wrap">
        <div className="relative w-full lg:flex-1 lg:min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search by name, phone, or receipt #..."
            className="pl-9.5 pr-8 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs sm:text-sm shadow-2xs focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search.length > 0 && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 lg:flex lg:flex-row gap-2 w-full lg:w-auto">
          <Select value={methodFilter} onValueChange={(v) => update({ method: v === "all" ? "" : v })}>
            <SelectTrigger className="w-full lg:w-40 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3 sm:px-3.5 text-xs font-medium shadow-2xs min-w-0"><SelectValue placeholder="Method" /></SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="all" className="rounded-xl text-xs">All Methods</SelectItem>
              <SelectItem value="cash" className="rounded-xl text-xs">Cash</SelectItem>
              <SelectItem value="cheque" className="rounded-xl text-xs">Cheque</SelectItem>
              <SelectItem value="online" className="rounded-xl text-xs">Online</SelectItem>
              <SelectItem value="upi" className="rounded-xl text-xs">UPI</SelectItem>
              <SelectItem value="card" className="rounded-xl text-xs">Card</SelectItem>
            </SelectContent>
          </Select>
          <Select value={dateFilter} onValueChange={v => update({ period: v === "today" ? "" : v, fromDate: "", toDate: "" })}>
            <SelectTrigger className="w-full lg:w-36 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3 sm:px-3.5 text-xs font-medium shadow-2xs min-w-0"><SelectValue placeholder="Period" /></SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="all" className="rounded-xl text-xs">All Time</SelectItem>
              <SelectItem value="today" className="rounded-xl text-xs">Today</SelectItem>
              <SelectItem value="week" className="rounded-xl text-xs">This Week</SelectItem>
              <SelectItem value="month" className="rounded-xl text-xs">This Month</SelectItem>
              <SelectItem value="custom" className="rounded-xl text-xs">Custom Range</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {dateFilter === 'custom' && (
          <div className="flex flex-row gap-2 w-full sm:w-auto">
            <Popover open={isFromCalendarOpen} onOpenChange={setIsFromCalendarOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="flex-1 sm:w-44 justify-start text-left font-normal bg-card ">
                  <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="truncate">{fromDate ? format(parseISO(fromDate), "PPP") : "From"}</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={fromDate ? parseISO(fromDate) : undefined}
                  onSelect={(date) => {
                    update({ fromDate: date ? format(date, "yyyy-MM-dd") : "", page: "" });
                    setIsFromCalendarOpen(false);
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <Popover open={isToCalendarOpen} onOpenChange={setIsToCalendarOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="flex-1 sm:w-44 justify-start text-left font-normal bg-card ">
                  <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="truncate">{toDate ? format(parseISO(toDate), "PPP") : "To"}</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={toDate ? parseISO(toDate) : undefined}
                  onSelect={(date) => {
                    update({ toDate: date ? format(date, "yyyy-MM-dd") : "", page: "" });
                    setIsToCalendarOpen(false);
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        )}
      </div>

      {/* Payments Table */}
      <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden py-0 gap-0">
        <CardHeader className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-zinc-800 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm sm:text-base font-semibold">Payment Transactions</CardTitle>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
            {filtered.length}
          </span>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4 sm:p-6 space-y-3">{[...Array(8)].map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}</div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 px-4 text-center gap-3">
              <div className="size-14 rounded-full bg-brand/10 ring-8 ring-brand/5 text-brand dark:text-blue-300 flex items-center justify-center">
                <IndianRupee className="size-6 stroke-[1.75]" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">No payments found</p>
                <p className="text-xs text-muted-foreground">Payments will appear here once fees are collected.</p>
              </div>
            </div>
          ) : (
            <>
              {/* Mobile Card Rows */}
              <div className="sm:hidden p-3 bg-muted/20 space-y-2.5">
                {filtered.map(p => {
                  const cfg = paymentMethodConfig[p.paymentMethod] || paymentMethodConfig.cash;
                  const stCfg = receiptStatusConfig[p.status] || receiptStatusConfig.completed;
                  const dotColor = p.status === "completed" ? "bg-emerald-500" : p.status === "cancelled" || p.status === "refunded" ? "bg-rose-500" : "bg-amber-500";
                  const dateLabel = (() => {
                    try { return format(parseISO(p.paidDate), "dd MMM yyyy"); } catch { return p.paidDate; }
                  })();
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => openPayment(p)}
                      className="w-full text-left rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card p-3.5 shadow-2xs space-y-2.5 hover:border-brand/30 active:scale-[0.99] transition-all cursor-pointer block"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="size-8 rounded-full bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400 flex items-center justify-center text-[11px] font-semibold shrink-0">
                            {p.studentName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-foreground truncate">
                              <HighlightText text={p.studentName} query={search} />
                            </p>
                            <p className="font-mono text-[11px] text-brand dark:text-blue-300 truncate">
                              <HighlightText text={p.receiptNumber} query={search} />
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className={`${stCfg.bg} rounded-full border-0 font-semibold capitalize text-[10.5px] px-2.5 py-0.5 shrink-0 inline-flex items-center gap-1.5`}>
                          <span className={`size-1.5 rounded-full shrink-0 ${dotColor}`} />
                          {p.status}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-zinc-800/80">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize shrink-0 bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                            {cfg.icon}{p.paymentMethod}
                          </span>
                          <span className="text-[11px] text-muted-foreground tabular-nums truncate">
                            {dateLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="font-bold text-sm text-foreground tabular-nums">
                            ₹{p.paidAmount.toLocaleString("en-IN")}
                          </span>
                          <ChevronRight className="size-4 text-muted-foreground/70" aria-hidden="true" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden sm:block overflow-x-auto no-scrollbar">
              <Table>
                <TableHeader className="bg-transparent">
                  <TableRow className="hover:bg-transparent border-b border-slate-100 dark:border-zinc-800">
                    <TableHead className="h-12 pl-5 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Receipt #</TableHead>
                    <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Student</TableHead>
                    <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Method</TableHead>
                    <TableHead className="hidden md:table-cell h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Original</TableHead>
                    <TableHead className="hidden md:table-cell h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Concession</TableHead>
                    <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Paid</TableHead>
                    <TableHead className="hidden md:table-cell h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Date</TableHead>
                    <TableHead className="h-12 w-28 text-center text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">Status</TableHead>
                    <TableHead className="h-12 w-16 pr-5 text-right text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold whitespace-nowrap">View</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map(p => {
                    const cfg = paymentMethodConfig[p.paymentMethod] || paymentMethodConfig.cash;
                    const stCfg = receiptStatusConfig[p.status] || receiptStatusConfig.completed;
                    const dotColor = p.status === "completed" ? "bg-emerald-500" : p.status === "cancelled" || p.status === "refunded" ? "bg-rose-500" : "bg-amber-500";
                    const dateLabel = (() => {
                      try { return format(parseISO(p.paidDate), "dd MMM yyyy"); } catch { return p.paidDate; }
                    })();
                    return (
                      <TableRow key={p.id} className="border-b border-slate-100 dark:border-zinc-800/80 last:border-none hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                        <TableCell className="pl-5 py-3.5 whitespace-nowrap">
                          <span className="font-mono text-xs font-semibold text-brand dark:text-blue-300">
                            <HighlightText text={p.receiptNumber} query={search} />
                          </span>
                        </TableCell>
                        <TableCell className="py-3.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="size-8 rounded-full bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400 flex items-center justify-center text-[11px] font-semibold shrink-0">
                              {p.studentName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                            <span className="font-medium text-[13px] text-foreground truncate">
                              <HighlightText text={p.studentName} query={search} />
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="py-3.5 whitespace-nowrap">
                          <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${cfg.color}`}>{cfg.icon}{p.paymentMethod}</div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell py-3.5 text-sm text-muted-foreground tabular-nums whitespace-nowrap">₹{p.totalAmount.toLocaleString()}</TableCell>
                        <TableCell className="hidden md:table-cell py-3.5 text-sm text-amber-600 dark:text-amber-400 tabular-nums whitespace-nowrap">{p.concessionTotal > 0 ? `-₹${p.concessionTotal.toLocaleString()}` : '–'}</TableCell>
                        <TableCell className="py-3.5 whitespace-nowrap"><span className="font-semibold text-sm text-emerald-600 dark:text-emerald-400 tabular-nums">₹{p.paidAmount.toLocaleString()}</span></TableCell>
                        <TableCell className="hidden md:table-cell py-3.5 text-xs text-muted-foreground tabular-nums whitespace-nowrap">{dateLabel}</TableCell>
                        <TableCell className="py-3.5 text-center">
                          <Badge variant="outline" className={`${stCfg.bg} rounded-full border-0 font-medium capitalize text-[11px] px-2.5 inline-flex items-center gap-1.5 whitespace-nowrap`}>
                            <span className={`size-1.5 rounded-full shrink-0 ${dotColor}`} />
                            {p.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-3.5 pr-5 text-right">
                          <Button variant="ghost" size="icon" className="size-8 rounded-full text-brand dark:text-blue-300 hover:bg-brand/10 cursor-pointer" onClick={() => openPayment(p)}>
                            <Eye className="size-4" />
                          </Button>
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

      {/* View Payment Detail Dialog */}
      <Dialog open={!!selectedPayment} onOpenChange={(open) => !open && closePayment()}>
        <DialogContent className="sm:max-w-md rounded-3xl p-5 sm:p-6 gap-4 max-h-[88dvh] overflow-y-auto">
          <DialogHeader className="text-left space-y-1">
            <DialogTitle className="flex items-center gap-2 text-base font-bold text-foreground">
              <span className="grid size-7 place-items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 shrink-0">
                <IndianRupee className="size-4" />
              </span>
              Payment Details
            </DialogTitle>
            <DialogDescription className="text-xs font-mono">
              {selectedPayment?.receiptNumber}
            </DialogDescription>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-3.5">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-brand/10 dark:bg-brand/15 border border-brand/20">
                <div className="size-10 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center text-xs font-bold shrink-0">
                  {selectedPayment.studentName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">{selectedPayment.studentName}</p>
                </div>
              </div>

              <div className="space-y-2 p-3.5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-800/40">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-muted-foreground">Original Amount</span>
                  <span className="font-medium tabular-nums">₹{selectedPayment.totalAmount.toLocaleString()}</span>
                </div>
                {selectedPayment.concessionTotal > 0 && (
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="text-muted-foreground">Concession</span>
                    <span className="font-medium text-amber-600 dark:text-amber-400 tabular-nums">-₹{selectedPayment.concessionTotal.toLocaleString()}</span>
                  </div>
                )}
                <div className="border-t border-slate-200/70 dark:border-zinc-700/70 pt-2 flex justify-between text-sm sm:text-base font-bold">
                  <span>Amount Paid</span>
                  <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">₹{selectedPayment.paidAmount.toLocaleString()}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card">
                  <p className="text-[11px] text-muted-foreground mb-1">Payment Method</p>
                  <div className="flex items-center gap-1.5 capitalize text-xs sm:text-sm font-semibold">
                    {(paymentMethodConfig[selectedPayment.paymentMethod] || paymentMethodConfig.cash).icon}
                    {selectedPayment.paymentMethod}
                  </div>
                </div>
                <div className="p-3 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card">
                  <p className="text-[11px] text-muted-foreground mb-1">Payment Date</p>
                  <p className="text-xs sm:text-sm font-semibold tabular-nums">{selectedPayment.paidDate}</p>
                </div>
                <div className="p-3 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card">
                  <p className="text-[11px] text-muted-foreground mb-1">Status</p>
                  <Badge variant="outline" className={`${(receiptStatusConfig[selectedPayment.status] || receiptStatusConfig.completed).bg} rounded-full border-0 capitalize text-[11px] font-semibold`}>{selectedPayment.status}</Badge>
                </div>
                <div className="p-3 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card">
                  <p className="text-[11px] text-muted-foreground mb-1">Fee Items</p>
                  <p className="text-xs sm:text-sm font-semibold tabular-nums">{selectedPayment.feeItems?.length || 0} item(s)</p>
                </div>
              </div>

              {selectedPayment.feeItems && selectedPayment.feeItems.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Fee Items</p>
                  <div className="divide-y divide-slate-100 dark:divide-zinc-800 rounded-2xl border border-slate-200/80 dark:border-zinc-800 overflow-hidden bg-card">
                    {selectedPayment.feeItems.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between px-3 py-2.5 text-xs sm:text-sm">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="size-5 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center text-[10px] font-bold shrink-0">{idx + 1}</span>
                          <span className="font-medium truncate">{item.feeCategoryName || item.type}</span>
                        </div>
                        <div className="text-right shrink-0 ml-2">
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">₹{item.paidAmount.toLocaleString()}</span>
                          {item.concession > 0 && <span className="text-[11px] text-amber-500 ml-1 tabular-nums">(-₹{item.concession.toLocaleString()})</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <DocumentPreview receipt={selectedPayment} />
              {selectedPayment.remarks && (
                <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-amber-900/20 border border-amber-200/70 dark:border-amber-800">
                  <p className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold mb-0.5">Remarks</p>
                  <p className="text-xs text-amber-800 dark:text-amber-300">{selectedPayment.remarks}</p>
                </div>
              )}

              <Button
                type="button"
                onClick={() => closePayment()}
                className="w-full h-9.5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
