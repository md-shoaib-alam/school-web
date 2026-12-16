"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";

interface ClassesFilterBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  sections: string[];
  activeSection: string;
  onSectionChange: (v: string) => void;
}

export function ClassesFilterBar({
  search,
  onSearchChange,
  sections,
  activeSection,
  onSectionChange,
}: ClassesFilterBarProps) {
  const pill = (isActive: boolean) =>
    `h-8 sm:h-9 rounded-full px-3.5 sm:px-4 text-xs font-semibold transition-colors shrink-0 ${
      isActive
        ? "bg-[#0D9488] text-white hover:bg-[#0F766E] shadow-2xs"
        : "border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 shadow-2xs"
    }`;

  return (
    <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
      {/* Desktop Search Input (Mobile uses the top-level sticky search bar) */}
      <div className="hidden sm:flex items-center gap-2.5 w-full sm:w-auto sm:flex-1 sm:max-w-md sm:min-w-[220px]">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search class or teacher..."
            className="h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-9.5 pr-9 text-sm shadow-2xs focus-visible:ring-[#0d9488] focus-visible:border-[#0d9488]"
            aria-label="Search class or teacher"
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
      </div>

      {/* Section Filter Pills (Visible on both mobile & desktop) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap py-0.5">
        <Button variant="ghost" className={pill(activeSection === "all")} onClick={() => onSectionChange("all")}>
          All
        </Button>
        {sections.map((sec) => (
          <Button
            key={sec}
            variant="ghost"
            className={pill(activeSection === sec)}
            onClick={() => onSectionChange(sec)}
          >
            Section {sec}
          </Button>
        ))}
      </div>
    </div>
  );
}
