"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Plus, X } from "lucide-react";

interface NoticesHeaderProps {
  search: string;
  onSearchChange: (v: string) => void;
  priorityFilter: string;
  onPriorityFilterChange: (v: string) => void;
  canCreate: boolean;
  onAddClick: () => void;
}

export function NoticesHeader({
  search,
  onSearchChange,
  priorityFilter,
  onPriorityFilterChange,
  canCreate,
  onAddClick,
}: NoticesHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
      <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto flex-1">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
          <Input
            placeholder="Search notices…"
            className="h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-9.5 pr-9 text-xs shadow-2xs focus-visible:ring-[#0d9488] focus-visible:border-[#0d9488]"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {search.length > 0 && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 size-5 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <X className="size-3.5" strokeWidth={2.5} />
            </button>
          )}
        </div>
        <Select value={priorityFilter} onValueChange={onPriorityFilterChange}>
          <SelectTrigger className="w-full sm:w-40 h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-medium shadow-2xs">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent className="rounded-2xl p-1">
            <SelectItem value="all" className="rounded-xl text-xs">All Priorities</SelectItem>
            <SelectItem value="normal" className="rounded-xl text-xs">Normal</SelectItem>
            <SelectItem value="important" className="rounded-xl text-xs">Important</SelectItem>
            <SelectItem value="urgent" className="rounded-xl text-xs">Urgent</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {canCreate && (
        <Button
          className="h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 text-xs font-semibold shrink-0 shadow-2xs cursor-pointer whitespace-nowrap"
          onClick={onAddClick}
        >
          <Plus className="size-3.5 mr-1.5" />
          Create Notice
        </Button>
      )}
    </div>
  );
}
