"use client";

import { Button } from "@/components/ui/button";
import { List, LayoutGrid, Plus } from "lucide-react";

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
  return (
    <div className="hidden sm:flex justify-between items-center gap-4">
      <div className="inline-flex items-center h-9 px-3.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-slate-600 dark:text-zinc-300 shadow-2xs">
        {totalClasses} classes configured
      </div>

      {/* Desktop Controls (View switcher & Add Class button) */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewMode("table")}
            className={`size-7 rounded-full p-0 ${
              viewMode === "table"
                ? "bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300"
                : "text-slate-500 hover:text-slate-800 dark:text-zinc-400"
            }`}
            aria-label="Table view"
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
            aria-label="Grid view"
          >
            <LayoutGrid className="size-3.5" />
          </Button>
        </div>
        {canCreate && (
          <Button
            className="h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 text-xs font-semibold shrink-0 shadow-2xs cursor-pointer"
            onClick={onAddClick}
          >
            <Plus className="size-3.5 mr-1.5" />
            Add Class
          </Button>
        )}
      </div>
    </div>
  );
}
