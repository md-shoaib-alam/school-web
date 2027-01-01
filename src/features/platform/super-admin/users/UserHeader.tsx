import { useState } from "react";
import { Users, ChevronDown, ChevronUp, BarChart3, Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { STAT_CARDS } from "./types";

interface UserHeaderProps {
  totalCount: number;
  roleCountsMap: Record<string, number>;
  onExport?: () => void;
  onAddUser?: () => void;
}

export function UserHeader({ totalCount, roleCountsMap, onExport, onAddUser }: UserHeaderProps) {
  const [showStatsOnMobile, setShowStatsOnMobile] = useState(false);

  const getCount = (key: string) => {
    if (key === "total") return totalCount;
    if (key === "admin") {
      return (roleCountsMap["admin"] ?? 0) + (roleCountsMap["super_admin"] ?? 0);
    }
    return roleCountsMap[key] ?? 0;
  };

  return (
    <div className="space-y-4">
      {/* Top Row: Title Pill (left) + Export & Add User (right) */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
          <span className="grid size-4 place-items-center text-brand dark:text-blue-400 shrink-0">
            <Users className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
            All Users
          </h1>
          <span className="inline-flex items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 px-2 py-0.5 text-[10.5px] font-semibold tabular-nums leading-none shrink-0">
            {totalCount.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onExport && (
            <Button
              variant="outline"
              onClick={onExport}
              className="h-9 px-3 sm:px-3.5 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-brand/10 hover:text-brand dark:hover:text-blue-300 text-foreground text-xs font-semibold gap-1.5 shadow-2xs transition-colors cursor-pointer"
            >
              <Download className="size-3.5 text-brand dark:text-blue-400" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          )}
          {onAddUser && (
            <Button
              onClick={onAddUser}
              className="h-9 px-3.5 sm:px-4 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="size-3.5" />
              <span>Add User</span>
            </Button>
          )}
        </div>
      </div>

      {/* Mobile Toggle Button for Stats Cards */}
      <div className="flex sm:hidden items-center justify-between">
        <button
          type="button"
          onClick={() => setShowStatsOnMobile((prev) => !prev)}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-foreground shadow-2xs cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <BarChart3 className="size-3.5 text-brand dark:text-blue-400" />
            <span>Overview ({totalCount.toLocaleString()} Users)</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <span>{showStatsOnMobile ? "Hide" : "Show"}</span>
            {showStatsOnMobile ? (
              <ChevronUp className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </div>
        </button>
      </div>

      {/* 6 Clean Static Metric Stat Cards */}
      <div className={`${showStatsOnMobile ? "grid" : "hidden"} sm:grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3`}>
        {STAT_CARDS.map((stat) => {
          const count = getCount(stat.key);
          return (
            <div
              key={stat.key}
              className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 shadow-2xs flex items-center justify-between gap-2"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground truncate">
                {stat.label}
              </p>
              <p className="text-lg sm:text-xl font-bold tracking-tight text-foreground tabular-nums leading-none shrink-0">
                {count.toLocaleString()}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
