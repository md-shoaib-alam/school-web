"use client";

import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, List, LayoutGrid, Trash2, MoreHorizontal, Sparkles } from "lucide-react";

interface TeachersHeaderProps {
  search: string;
  onSearchChange: (v: string) => void;
  viewMode: "table" | "grid";
  setViewMode: (mode: "table" | "grid") => void;
  canCreate: boolean;
  onAddClick: () => void;
  onAiDashboardClick?: () => void;
  onTrashClick?: () => void;
}

export function TeachersHeader({
  search,
  onSearchChange,
  viewMode,
  setViewMode,
  canCreate,
  onAddClick,
  onAiDashboardClick,
  onTrashClick,
}: TeachersHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
      <SearchInput
        id="search_teachers"
        value={search}
        onChange={onSearchChange}
        placeholder="Search teachers..."
        delay={400}
        className="hidden sm:block w-full sm:max-w-sm flex-1 order-2 sm:order-1"
      />
      <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto order-1 sm:order-2">
        <div className="flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewMode("table")}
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
            className={`size-7 rounded-full p-0 ${
              viewMode === "grid"
                ? "bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300"
                : "text-slate-500 hover:text-slate-800 dark:text-zinc-400"
            }`}
          >
            <LayoutGrid className="size-3.5" />
          </Button>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {canCreate && (
            <Button
              className="h-9 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-3.5 sm:px-4 text-xs font-semibold shrink-0 gap-1.5 shadow-2xs cursor-pointer"
              onClick={onAddClick}
            >
              <Plus className="size-3.5" />
              Add Teacher
            </Button>
          )}
          {(onAiDashboardClick || onTrashClick) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="More teacher actions"
                  className="hidden sm:inline-flex size-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-2xs cursor-pointer"
                >
                  <MoreHorizontal className="size-4 text-slate-600 dark:text-zinc-300" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onAiDashboardClick && (
                  <DropdownMenuItem
                    onSelect={onAiDashboardClick}
                    className="cursor-pointer"
                  >
                    <Sparkles className="size-4 mr-2 text-brand dark:text-blue-400" />
                    AI Dashboard
                  </DropdownMenuItem>
                )}
                {onAiDashboardClick && onTrashClick && <DropdownMenuSeparator />}
                {onTrashClick && (
                  <DropdownMenuItem
                    onSelect={onTrashClick}
                    className="text-rose-600 dark:text-rose-400 focus:text-rose-600 dark:focus:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="size-4 mr-2 text-rose-600 dark:text-rose-400" />
                    Trash
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  );
}