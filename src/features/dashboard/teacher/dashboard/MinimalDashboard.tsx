"use client";

import { Search } from "lucide-react";

interface MinimalDashboardProps {
  filteredQuickActions: any[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  navigateTo: (screen: string) => void;
}

export function MinimalDashboard({
  filteredQuickActions,
  searchQuery,
  setSearchQuery,
  navigateTo,
}: MinimalDashboardProps) {
  return (
    <div className="space-y-5 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs self-start">
          <h3 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50">
            Quick Actions
          </h3>
        </div>
        
        {/* Search bar */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search actions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-4 text-xs sm:text-sm rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-foreground shadow-2xs transition-all"
          />
        </div>
      </div>

      {filteredQuickActions.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No matching quick actions found.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 sm:gap-4">
          {filteredQuickActions.map((action) => (
            <button
              key={action.screen}
              type="button"
              onClick={() => navigateTo(action.screen)}
              className="flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-zinc-800 hover:shadow-sm hover:border-[#0D9488]/30 transition-all bg-white dark:bg-zinc-900 text-center group gap-3 cursor-pointer shadow-2xs"
            >
              <div
                className={`p-3 rounded-xl text-white ${action.color} transition-transform group-hover:scale-105 shadow-xs`}
              >
                {action.icon}
              </div>
              <span className="text-xs sm:text-sm font-semibold text-foreground leading-tight">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
