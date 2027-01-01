import React from "react";
import { Search, Layers, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SubscriptionFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  planFilter: string;
  onPlanFilterChange: (val: string) => void;
}

export function SubscriptionFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  planFilter,
  onPlanFilterChange,
}: SubscriptionFiltersProps) {
  return (
    <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center min-w-0">
      {/* Search */}
      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
        <Input
          placeholder="Search schools by name, domain, or plan..."
          className="pl-9 pr-8 h-9 text-xs rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 placeholder:text-muted-foreground shadow-2xs focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {/* Filter dropdowns */}
      <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
        {/* Status Filter */}
        <Select value={statusFilter} onValueChange={onStatusFilterChange}>
          <SelectTrigger className="flex-1 sm:flex-none sm:w-[130px] h-9 text-xs rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 shadow-2xs px-3">
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-brand" />
              <SelectValue placeholder="All Status" />
            </div>
          </SelectTrigger>
          <SelectContent className="text-xs rounded-xl">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="trial">Trial Mode</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        {/* Plan Filter */}
        <Select value={planFilter} onValueChange={onPlanFilterChange}>
          <SelectTrigger className="flex-1 sm:flex-none sm:w-[130px] h-9 text-xs rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 shadow-2xs px-3">
            <div className="flex items-center gap-1.5">
              <Layers className="size-3.5 text-muted-foreground" />
              <SelectValue placeholder="All Plans" />
            </div>
          </SelectTrigger>
          <SelectContent className="text-xs rounded-xl">
            <SelectItem value="all">All Plans</SelectItem>
            <SelectItem value="basic">Starter Plan</SelectItem>
            <SelectItem value="standard">Growth Plan</SelectItem>
            <SelectItem value="premium">Institution Plan</SelectItem>
            <SelectItem value="enterprise">Enterprise Plan</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
