"use client";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { MONTH_NAMES, ALL_EVENT_TYPES, EVENT_TYPE_COLORS, EVENT_TYPE_LABELS } from "./types";

interface CalendarHeaderProps {
  currentYear?: number;
  currentMonth?: number;
  typeFilter: string;
  setTypeFilter: (v: string) => void;
  goToPrevMonth?: () => void;
  goToNextMonth?: () => void;
  goToToday?: () => void;
  canCreate: boolean;
  openCreateDialog: () => void;
  title?: string;
  description?: string;
  showNavigation?: boolean;
}

export function CalendarHeader({
  currentYear,
  currentMonth,
  typeFilter,
  setTypeFilter,
  goToPrevMonth,
  goToNextMonth,
  goToToday,
  canCreate,
  openCreateDialog,
  title = "Calendar",
  description = "View school events and activities",
  showNavigation = false,
}: CalendarHeaderProps) {
  return (
    <div className="space-y-3">
      {/* Title & Actions Top Row */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 justify-between sm:items-center">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="inline-flex h-9 w-fit items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
            <span className="grid size-5 place-items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 shrink-0">
              <CalendarDays className="size-3.5" />
            </span>
            <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
              {title}
            </h1>
          </div>

          {canCreate && (
            <Button
              size="sm"
              className="sm:hidden bg-brand hover:bg-brand/90 text-brand-foreground shadow-2xs rounded-full h-9 px-3.5 gap-1.5 text-xs font-semibold shrink-0 cursor-pointer whitespace-nowrap"
              onClick={openCreateDialog}
            >
              <Plus className="size-3.5 stroke-[2.5]" />
              <span>Add Event</span>
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-[160px] h-9 text-xs font-medium rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent className="rounded-xl p-1 border-slate-200/90 dark:border-zinc-800 shadow-lg">
              <SelectItem value="all" className="rounded-lg px-3 py-2 text-xs">All Categories</SelectItem>
              {ALL_EVENT_TYPES.map((t) => (
                <SelectItem key={t} value={t} className="rounded-lg px-3 py-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full" style={{ backgroundColor: EVENT_TYPE_COLORS[t] }} />
                    <span>{EVENT_TYPE_LABELS[t]}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {canCreate && (
            <Button
              size="sm"
              className="hidden sm:inline-flex bg-brand hover:bg-brand/90 text-brand-foreground shadow-2xs rounded-full h-9 px-4 gap-1.5 text-xs font-semibold shrink-0 cursor-pointer whitespace-nowrap"
              onClick={openCreateDialog}
            >
              <Plus className="size-3.5 stroke-[2.5]" />
              <span>Add Event</span>
            </Button>
          )}
        </div>
      </div>

      {/* Optional Month navigation row (used only if navigation not handled inside calendar grid) */}
      {showNavigation && currentMonth !== undefined && currentYear !== undefined && goToPrevMonth && goToNextMonth && (
        <div className="px-4 py-2.5 sm:px-5 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className="size-8 rounded-full text-foreground hover:bg-card flex items-center justify-center transition-colors" 
              onClick={goToPrevMonth}
            >
              <ChevronLeft className="size-4" />
            </Button>
            
            <h2 className="text-sm font-semibold text-foreground tracking-tight min-w-[120px] text-center">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </h2>

            <Button 
              variant="ghost" 
              size="icon" 
              className="size-8 rounded-full text-foreground hover:bg-card flex items-center justify-center transition-colors" 
              onClick={goToNextMonth}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>

          {goToToday && (
            <Button 
              variant="outline" 
              size="sm" 
              className="h-8 px-3.5 text-xs font-medium hover:bg-card rounded-xl text-foreground"
              onClick={goToToday}
            >
              Today
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
