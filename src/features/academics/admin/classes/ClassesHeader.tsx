"use client";

import { useLayoutEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { List, LayoutGrid, Plus } from "lucide-react";
import { usePillSlider } from "@/lib/pill-slider";

interface ClassesHeaderProps {
  totalClasses: number;
  viewMode: "table" | "grid";
  setViewMode: (mode: "table" | "grid") => void;
  canCreate: boolean;
  onAddClick: () => void;
}

export function ClassesHeader({
  totalClasses,
  viewMode,
  setViewMode,
  canCreate,
  onAddClick,
}: ClassesHeaderProps) {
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
    <div className="hidden sm:flex justify-between items-center gap-4">
      <div className="inline-flex items-center h-9 px-3.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-slate-600 dark:text-zinc-300 shadow-2xs">
        {totalClasses} classes configured
      </div>

      {/* Desktop Controls (View switcher & Add Class button) */}
      <div className="flex items-center gap-2.5">
        <div
          ref={toggleRef}
          className="relative flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs select-none"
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
            className={`relative z-10 inline-flex items-center gap-1.5 h-7 rounded-full px-3 text-xs font-semibold transition-colors duration-200 cursor-pointer ${
              viewMode === "table"
                ? "text-brand dark:text-blue-300"
                : "text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
            aria-label="List view"
          >
            <List className="size-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            data-view-tab
            data-active={viewMode === "grid" ? "true" : undefined}
            onClick={() => setViewMode("grid")}
            className={`relative z-10 inline-flex items-center gap-1.5 h-7 rounded-full px-3 text-xs font-semibold transition-colors duration-200 cursor-pointer ${
              viewMode === "grid"
                ? "text-brand dark:text-blue-300"
                : "text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
            aria-label="Grid view"
          >
            <LayoutGrid className="size-3.5" />
            <span>Grid</span>
          </button>
        </div>
        {canCreate && (
          <Button
            className="h-9 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-4 text-xs font-semibold shrink-0 shadow-2xs cursor-pointer"
            onClick={onAddClick}
          >
            <Plus className="size-3.5" />
            Add Class
          </Button>
        )}
      </div>
    </div>
  );
}
