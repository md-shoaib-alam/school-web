'use client';

import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { DateRange } from 'react-day-picker';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Search, RotateCcw, Filter, X, Calendar as CalendarIcon } from 'lucide-react';
import { leaveTypeConfig } from './leave-request';

interface LeaveFilterBarProps {
  activeTab: string;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  leaveTypeFilter: string;
  onLeaveTypeFilterChange: (value: string) => void;
  startDateFilter: string;
  onStartDateFilterChange: (value: string) => void;
  endDateFilter: string;
  onEndDateFilterChange: (value: string) => void;
  minFromDate: string | undefined;
  onResetFilters: () => void;
  onApplyFilters: () => void;
}

export function LeaveFilterBar({
  activeTab,
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  leaveTypeFilter,
  onLeaveTypeFilterChange,
  startDateFilter,
  onStartDateFilterChange,
  endDateFilter,
  onEndDateFilterChange,
  minFromDate,
  onResetFilters,
  onApplyFilters,
}: LeaveFilterBarProps) {
  const [dateOpen, setDateOpen] = useState(false);

  const selectedRange: DateRange | undefined =
    startDateFilter || endDateFilter
      ? {
          from: startDateFilter ? parseISO(startDateFilter) : undefined,
          to: endDateFilter ? parseISO(endDateFilter) : undefined,
        }
      : undefined;

  const rangeLabel = selectedRange?.from
    ? selectedRange.to
      ? `${format(selectedRange.from, 'MMM d')} – ${format(selectedRange.to, 'MMM d, yyyy')}`
      : `${format(selectedRange.from, 'MMM d, yyyy')} – …`
    : 'Date range';

  return (
    <Card className="rounded-2xl py-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 sm:p-4 shadow-2xs">
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
        {/* Search Box */}
        <div className="col-span-2 relative sm:flex-1 sm:min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={e => onSearchQueryChange(e.target.value)}
            placeholder={`Search by ${activeTab === 'student' ? 'student name or reason...' : activeTab === 'teacher' ? 'teacher name or reason...' : 'staff name or reason...'}`}
            className="pl-9.5 pr-9 h-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs shadow-2xs focus-visible:ring-brand focus-visible:border-brand"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchQueryChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 size-5 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <X className="size-3.5" strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Status Dropdown */}
        <div className="w-full sm:w-34">
          <Select value={statusFilter} onValueChange={onStatusFilterChange}>
            <SelectTrigger className="w-full h-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 text-xs font-medium shadow-2xs">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1">
              <SelectItem value="all" className="rounded-xl text-xs">All Status</SelectItem>
              <SelectItem value="pending" className="rounded-xl text-xs">Pending</SelectItem>
              <SelectItem value="approved" className="rounded-xl text-xs">Approved</SelectItem>
              <SelectItem value="rejected" className="rounded-xl text-xs">Rejected</SelectItem>
              <SelectItem value="cancelled" className="rounded-xl text-xs">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Type Dropdown */}
        <div className="w-full sm:w-34">
          <Select value={leaveTypeFilter} onValueChange={onLeaveTypeFilterChange}>
            <SelectTrigger className="w-full h-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 text-xs font-medium shadow-2xs">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1">
              <SelectItem value="all" className="rounded-xl text-xs">All Types</SelectItem>
              {Object.keys(leaveTypeConfig).map(k => (
                <SelectItem key={k} value={k} className="rounded-xl text-xs capitalize">
                  {leaveTypeConfig[k]?.label || k}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Unified Date Range Picker */}
        <div className="col-span-2 sm:w-auto">
          <Popover open={dateOpen} onOpenChange={setDateOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto min-w-[180px] h-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 text-xs font-medium shadow-2xs justify-between gap-2"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <CalendarIcon className="size-3.5 text-brand dark:text-blue-400 shrink-0" />
                  <span className={`truncate ${!selectedRange?.from ? 'text-muted-foreground' : 'text-foreground'}`}>
                    {rangeLabel}
                  </span>
                </span>
                {(startDateFilter || endDateFilter) && (
                  <span
                    role="button"
                    aria-label="Clear date range"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartDateFilterChange('');
                      onEndDateFilterChange('');
                    }}
                    className="size-4 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center text-muted-foreground shrink-0"
                  >
                    <X className="size-3" />
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 rounded-2xl" align="start" collisionPadding={16}>
              <Calendar
                mode="range"
                selected={selectedRange}
                onSelect={(range) => {
                  onStartDateFilterChange(range?.from ? format(range.from, 'yyyy-MM-dd') : '');
                  onEndDateFilterChange(range?.to ? format(range.to, 'yyyy-MM-dd') : '');
                  if (range?.from && range?.to) setDateOpen(false);
                }}
                disabled={minFromDate ? (d) => d < parseISO(minFromDate) : undefined}
                numberOfMonths={1}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Action Buttons: Reset & Filter */}
        <div className="col-span-2 grid grid-cols-2 sm:flex items-center gap-2 sm:ml-auto w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={onResetFilters}
            className="w-full sm:w-auto h-9 px-3.5 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-foreground hover:bg-slate-50 dark:hover:bg-zinc-800 text-xs font-semibold gap-1.5 shadow-2xs cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>Reset</span>
          </Button>
          <Button
            className="w-full sm:w-auto h-9 px-4 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground text-xs font-semibold shadow-2xs gap-1.5 cursor-pointer"
            onClick={onApplyFilters}
          >
            <Filter className="size-3.5" />
            <span>Filter</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
