"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, X } from "lucide-react";
import { TICKET_CATEGORIES } from "./constants";

interface TicketFiltersProps {
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  priorityFilter: string;
  setPriorityFilter: (v: string) => void;
  categoryFilter: string;
  setCategoryFilter: (v: string) => void;
}

export function TicketFilters({
  statusFilter,
  setStatusFilter,
  searchQuery,
  setSearchQuery,
  priorityFilter,
  setPriorityFilter,
  categoryFilter,
  setCategoryFilter,
}: TicketFiltersProps) {
  const triggerClass =
    "rounded-full data-[state=active]:text-[#0D9488] dark:data-[state=active]:text-teal-300 data-[state=active]:shadow-none text-slate-500 hover:text-slate-800 dark:text-zinc-400 font-semibold cursor-pointer transition-colors px-3.5 h-8 text-xs whitespace-nowrap";

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto no-scrollbar max-w-full">
        <Tabs value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList
            pillClassName="rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 shadow-none"
            className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 h-10 shadow-2xs"
          >
            <TabsTrigger value="all" className={triggerClass}>All</TabsTrigger>
            <TabsTrigger value="open" className={triggerClass}>Open</TabsTrigger>
            <TabsTrigger value="in_progress" className={triggerClass}>In Progress</TabsTrigger>
            <TabsTrigger value="on_hold" className={triggerClass}>On Hold</TabsTrigger>
            <TabsTrigger value="resolved" className={triggerClass}>Resolved</TabsTrigger>
            <TabsTrigger value="closed" className={triggerClass}>Closed</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
          <Input
            placeholder="Search by title..."
            className="h-9 pl-9.5 pr-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs shadow-2xs focus-visible:ring-[#0d9488] focus-visible:border-[#0d9488]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 size-5 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <X className="size-3.5" strokeWidth={2.5} />
            </button>
          )}
        </div>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-full sm:w-40 h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-medium shadow-2xs">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent className="rounded-2xl p-1">
            <SelectItem value="all" className="rounded-xl text-xs">All Priorities</SelectItem>
            <SelectItem value="urgent" className="rounded-xl text-xs">Urgent</SelectItem>
            <SelectItem value="high" className="rounded-xl text-xs">High</SelectItem>
            <SelectItem value="medium" className="rounded-xl text-xs">Medium</SelectItem>
            <SelectItem value="low" className="rounded-xl text-xs">Low</SelectItem>
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-44 h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-medium shadow-2xs">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent className="rounded-2xl p-1">
            <SelectItem value="all" className="rounded-xl text-xs">All Categories</SelectItem>
            {TICKET_CATEGORIES.map((cat) => (
              <SelectItem key={cat.value} value={cat.value} className="rounded-xl text-xs">
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
