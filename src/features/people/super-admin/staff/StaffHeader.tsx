import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus, ShieldCheck, LayoutGrid, List, X } from "lucide-react";
import { StaffViewMode } from "./types";

interface StaffHeaderProps {
  search: string;
  onSearchChange: (val: string) => void;
  canCreate: boolean;
  onAddClick: () => void;
  viewMode: StaffViewMode;
  onViewModeChange: (mode: StaffViewMode) => void;
}

export function StaffHeader({
  search,
  onSearchChange,
  canCreate,
  onAddClick,
  viewMode,
  onViewModeChange,
}: StaffHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
      <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
        <span className="grid size-4 place-items-center text-brand dark:text-blue-400 shrink-0">
          <ShieldCheck className="size-3.5" />
        </span>
        <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
          Platform Staff
        </h1>
      </div>

      <div className="flex gap-2 items-center w-full sm:w-auto">
        <div className="relative flex-1 sm:flex-none w-full sm:w-60 group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search staff..."
            className="pl-9 pr-8 h-9 text-xs rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 shadow-2xs focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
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

        {/* View Mode Toggle (Desktop) */}
        <div className="hidden sm:flex items-center bg-slate-100/90 dark:bg-zinc-800/80 border border-slate-200/70 dark:border-zinc-700/70 p-0.5 rounded-full h-9 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className={`size-7.5 rounded-full transition-colors cursor-pointer ${
              viewMode === "grid"
                ? "bg-white dark:bg-zinc-900 text-brand dark:text-blue-300 shadow-2xs font-semibold"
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
                ? "bg-white dark:bg-zinc-900 text-brand dark:text-blue-300 shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => onViewModeChange("table")}
            title="List View"
          >
            <List className="size-3.5" />
          </Button>
        </div>

        {canCreate && (
          <Button
            className="h-9 px-4 text-xs font-semibold rounded-full bg-brand hover:bg-brand/90 text-brand-foreground shrink-0 gap-1.5 shadow-xs cursor-pointer"
            onClick={onAddClick}
          >
            <Plus className="size-3.5" />
            <span>Add Staff</span>
          </Button>
        )}
      </div>
    </div>
  );
}
