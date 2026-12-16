"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ClassSelect } from "@/components/ui/class-select";
import { Search, List, LayoutGrid, X } from "lucide-react";

interface SubjectsFiltersProps {
  search: string;
  onSearchChange: (v: string) => void;
  classFilter: string;
  onClassFilterChange: (v: string) => void;
  viewMode: "table" | "grid";
  setViewMode: (mode: "table" | "grid") => void;
}

export function SubjectsFilters({
  search,
  onSearchChange,
  classFilter,
  onClassFilterChange,
  viewMode,
  setViewMode,
}: SubjectsFiltersProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* Top filter row: search + class select */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center justify-between w-full">
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center flex-1">
          <div className="hidden sm:block relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
            <Input
              placeholder="Search subjects…"
              className="h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-9.5 pr-9 w-full text-sm shadow-2xs focus-visible:ring-[#0d9488] focus-visible:border-[#0d9488]"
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
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="flex-1 min-w-0 sm:w-[200px]">
              <ClassSelect
                value={classFilter}
                onValueChange={onClassFilterChange}
                placeholder="Select Class"
                className="w-full h-9 rounded-full"
              />
            </div>
            {/* View Mode Toggle */}
            <div className="flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs shrink-0 sm:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("table")}
                className={`size-7 rounded-full p-0 ${
                  viewMode === "table"
                    ? "bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300"
                    : "text-slate-500 hover:text-slate-800 dark:text-zinc-400"
                }`}
              >
                <List className="size-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("grid")}
                className={`size-7 rounded-full p-0 ${
                  viewMode === "grid"
                    ? "bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300"
                    : "text-slate-500 hover:text-slate-800 dark:text-zinc-400"
                }`}
              >
                <LayoutGrid className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Desktop View Mode Toggle */}
        <div className="hidden sm:flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewMode("table")}
            className={`size-7 rounded-full p-0 ${
              viewMode === "table"
                ? "bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300"
                : "text-slate-500 hover:text-slate-800 dark:text-zinc-400"
            }`}
          >
            <List className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewMode("grid")}
            className={`size-7 rounded-full p-0 ${
              viewMode === "grid"
                ? "bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300"
                : "text-slate-500 hover:text-slate-800 dark:text-zinc-400"
            }`}
          >
            <LayoutGrid className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
