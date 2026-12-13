"use client";

import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { UserPlus, List, LayoutGrid, Trash2 } from "lucide-react";

interface ParentsHeaderProps {
  search: string;
  onSearchChange: (v: string) => void;
  totalParents: number;
  totalChildren: number;
  viewMode: "table" | "grid";
  setViewMode: (mode: "table" | "grid") => void;
  onAddClick: () => void;
  onTrashClick?: () => void;
}

export function ParentsHeader({
  search,
  onSearchChange,
  viewMode,
  setViewMode,
  onAddClick,
  onTrashClick,
}: ParentsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
      <SearchInput
        id="search_parents"
        value={search}
        onChange={onSearchChange}
        placeholder="Search parents or children..."
        delay={400}
        className="hidden sm:block w-full sm:max-w-sm flex-1 order-2 sm:order-1"
      />
      <div className="flex items-center justify-between sm:justify-start gap-2.5 w-full sm:w-auto order-1 sm:order-2">
        <div className="flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs">
          {onTrashClick && (
          <Button
            type="button"
            variant="outline"
            className="h-9 rounded-full px-3 text-xs font-medium text-rose-600 border-rose-200 hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-950/40 shrink-0 cursor-pointer"
            onClick={onTrashClick}
          >
            <Trash2 className="size-3.5 mr-1.5" />
            Trash
          </Button>
        )}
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
          {onTrashClick && (
          <Button
            type="button"
            variant="outline"
            className="h-9 rounded-full px-3 text-xs font-medium text-rose-600 border-rose-200 hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-950/40 shrink-0 cursor-pointer"
            onClick={onTrashClick}
          >
            <Trash2 className="size-3.5 mr-1.5" />
            Trash
          </Button>
        )}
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
        {onTrashClick && (
          <Button
            type="button"
            variant="outline"
            className="h-9 rounded-full px-3 text-xs font-medium text-rose-600 border-rose-200 hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-950/40 shrink-0 cursor-pointer"
            onClick={onTrashClick}
          >
            <Trash2 className="size-3.5 mr-1.5" />
            Trash
          </Button>
        )}
        <Button
          className="h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 text-xs font-semibold shrink-0 shadow-2xs cursor-pointer"
          onClick={onAddClick}
        >
          <UserPlus className="size-3.5 mr-1.5" /> Add Parent
        </Button>
      </div>
    </div>
  );
}