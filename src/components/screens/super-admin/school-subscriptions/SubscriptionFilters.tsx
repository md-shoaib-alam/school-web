import React from "react";
import { Search, Layers, LayoutGrid, List, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SubscriptionFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  planFilter: string;
  onPlanFilterChange: (val: string) => void;
  viewMode: "table" | "grid";
  onViewModeChange: (mode: "table" | "grid") => void;
}

export function SubscriptionFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  planFilter,
  onPlanFilterChange,
  viewMode,
  onViewModeChange,
}: SubscriptionFiltersProps) {
  return (
    <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center min-w-0">
      {/* Search */}
      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
        <Input
          placeholder="Search schools by name, domain, or plan..."
          className="pl-9 pr-8 h-9 text-xs rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 placeholder:text-muted-foreground shadow-2xs"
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
              <span className="size-1.5 rounded-full bg-[#0D9488]" />
              <SelectValue placeholder="All Status" />
            </div>
          </SelectTrigger>
          <SelectContent className="text-xs rounded-xl">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="trial">Trial Mode</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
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
            <SelectItem value="basic">Basic</SelectItem>
            <SelectItem value="standard">Standard</SelectItem>
            <SelectItem value="premium">Premium</SelectItem>
          </SelectContent>
        </Select>

        {/* View Mode Toggle (Desktop) */}
        <div className="hidden sm:flex items-center bg-slate-100/90 dark:bg-zinc-800/80 border border-slate-200/70 dark:border-zinc-700/70 p-0.5 rounded-full h-9 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className={`size-7.5 rounded-full transition-colors cursor-pointer ${
              viewMode === "grid"
                ? "bg-white dark:bg-zinc-900 text-[#0F766E] dark:text-[#2DD4BF] shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => onViewModeChange("grid")}
            title="Grid View"
          >
            <LayoutGrid className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={`size-7.5 rounded-full transition-colors cursor-pointer ${
              viewMode === "table"
                ? "bg-white dark:bg-zinc-900 text-[#0F766E] dark:text-[#2DD4BF] shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => onViewModeChange("table")}
            title="Table View"
          >
            <List className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
