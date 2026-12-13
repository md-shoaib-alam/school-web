'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Search, RotateCcw, Filter, X } from 'lucide-react';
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
  return (
    <Card className="rounded-2xl py-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 sm:p-4 shadow-2xs">
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Search Box */}
        <div className="relative flex-1 min-w-[200px] sm:min-w-[260px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={e => onSearchQueryChange(e.target.value)}
            placeholder={`Search by ${activeTab === 'student' ? 'student name or reason...' : activeTab === 'teacher' ? 'teacher name or reason...' : 'staff name or reason...'}`}
            className="pl-9.5 pr-9 h-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs shadow-2xs focus-visible:ring-[#0d9488] focus-visible:border-[#0d9488]"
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
        <div className="w-[calc(50%-5px)] sm:w-36">
          <Select value={statusFilter} onValueChange={onStatusFilterChange}>
            <SelectTrigger className="h-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 text-xs font-medium shadow-2xs">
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
        <div className="w-[calc(50%-5px)] sm:w-36">
          <Select value={leaveTypeFilter} onValueChange={onLeaveTypeFilterChange}>
            <SelectTrigger className="h-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 text-xs font-medium shadow-2xs">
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

        {/* Date Filter (Start Date) */}
        <div className="w-[calc(50%-5px)] sm:w-38">
          <Input
            type="date"
            value={startDateFilter}
            min={minFromDate}
            onChange={e => onStartDateFilterChange(e.target.value)}
            placeholder="From Date"
            className="h-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 text-xs shadow-2xs"
          />
        </div>

        {/* Date Filter (End Date) */}
        <div className="w-[calc(50%-5px)] sm:w-38">
          <Input
            type="date"
            value={endDateFilter}
            onChange={e => onEndDateFilterChange(e.target.value)}
            placeholder="To Date"
            className="h-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 text-xs shadow-2xs"
          />
        </div>

        {/* Action Buttons: Reset & Filter */}
        <div className="flex items-center gap-2 ml-auto w-full sm:w-auto justify-end">
          <Button
            variant="outline"
            onClick={onResetFilters}
            className="h-9 px-3.5 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-foreground hover:bg-slate-50 dark:hover:bg-zinc-800 text-xs font-semibold gap-1.5 shadow-2xs cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>Reset</span>
          </Button>
          <Button
            className="h-9 px-4 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold shadow-2xs gap-1.5 cursor-pointer"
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
