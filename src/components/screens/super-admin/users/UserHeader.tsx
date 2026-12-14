import { useState } from "react";
import { Users, ChevronDown, ChevronUp, BarChart3 } from "lucide-react";
import { STAT_CARDS } from "./types";

interface UserHeaderProps {
  totalCount: number;
  roleCountsMap: Record<string, number>;
}

export function UserHeader({ totalCount, roleCountsMap }: UserHeaderProps) {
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
      {/* Compact Pill Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
            <Users className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            All Users
          </h1>
          <span className="inline-flex items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] px-2 py-0.5 text-[10.5px] font-semibold tabular-nums leading-none">
            {totalCount.toLocaleString()}
          </span>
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
            <div className="size-6 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center">
              <BarChart3 className="size-3.5" />
            </div>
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

      {/* 6 Compact Metric Stat Cards */}
      <div className={`${showStatsOnMobile ? "grid" : "hidden"} sm:grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3`}>
        {STAT_CARDS.map((stat) => {
          const count = getCount(stat.key);
          const Icon = stat.icon;

          return (
            <div
              key={stat.key}
              className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-3 shadow-2xs flex items-center gap-3"
            >
              <div className={`size-9 rounded-full flex items-center justify-center shrink-0 ${stat.iconBg}`}>
                <Icon className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted-foreground truncate">
                  {stat.label}
                </p>
                <p className="text-lg sm:text-xl font-bold tracking-tight text-foreground tabular-nums leading-tight">
                  {count.toLocaleString()}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
