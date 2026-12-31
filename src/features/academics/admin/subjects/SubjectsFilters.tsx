"use client";

import { useLayoutEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ClassSelect } from "@/components/ui/class-select";
import { Search, List, LayoutGrid, X } from "lucide-react";
import { usePillSlider } from "@/lib/pill-slider";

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
  const toggleRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const place = usePillSlider(toggleRef);

  useLayoutEffect(() => {
    const box = toggleRef.current;
    if (!box) return;
    place(pillRef.current, box.querySelector<HTMLElement>("[data-view-tab][data-active='true']"));
  }, [viewMode, place]);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const box = toggleRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      place(pillRef.current, box.querySelector<HTMLElement>("[data-view-tab][data-active='true']"), true);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [place]);

  return (
    <div className="flex flex-col gap-3">
      {/* Top filter row: search + class select */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center justify-between w-full">
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center flex-1">
          <div className="hidden sm:block relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
            <Input
              placeholder="Search subjects…"
              className="h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-9.5 pr-9 w-full text-sm shadow-2xs focus-visible:ring-0 focus-visible:border-brand dark:focus-visible:border-brand"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {search.length > 0 && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 size-5 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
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
            {/* Mobile View Mode Toggle */}
            <div className="flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs shrink-0 sm:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("table")}
                aria-label="List view"
                className={`size-7 rounded-full p-0 ${
                  viewMode === "table"
                    ? "bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300"
                    : "text-slate-500 hover:text-slate-800 dark:text-zinc-400"
                }`}
              >
                <List className="size-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                className={`size-7 rounded-full p-0 ${
                  viewMode === "grid"
                    ? "bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300"
                    : "text-slate-500 hover:text-slate-800 dark:text-zinc-400"
                }`}
              >
                <LayoutGrid className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Desktop View Mode Toggle with labels + gliding pill */}
        <div
          ref={toggleRef}
          className="hidden sm:flex relative items-center gap-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs shrink-0 select-none"
        >
          <div
            ref={pillRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-brand/10 dark:bg-brand/20 opacity-0 will-change-transform"
          />
          <button
            type="button"
            data-view-tab
            data-active={viewMode === "table" ? "true" : undefined}
            onClick={() => setViewMode("table")}
            aria-label="List view"
            className={`relative z-10 inline-flex items-center gap-1.5 h-7 rounded-full px-3 text-xs font-semibold transition-colors duration-200 cursor-pointer ${
              viewMode === "table"
                ? "text-brand dark:text-blue-300"
                : "text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <List className="size-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            data-view-tab
            data-active={viewMode === "grid" ? "true" : undefined}
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={`relative z-10 inline-flex items-center gap-1.5 h-7 rounded-full px-3 text-xs font-semibold transition-colors duration-200 cursor-pointer ${
              viewMode === "grid"
                ? "text-brand dark:text-blue-300"
                : "text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <LayoutGrid className="size-3.5" />
            <span>Grid</span>
          </button>
        </div>
      </div>
    </div>
  );
}
