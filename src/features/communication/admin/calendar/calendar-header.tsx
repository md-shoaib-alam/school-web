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
    <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      {/* Title & Actions Top Row */}
      <div className="p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row gap-2.5 sm:gap-4 justify-between items-start sm:items-center">
        <div className="flex items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          <div className="size-8 sm:size-9 shrink-0 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center">
            <CalendarDays className="size-4" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-bold text-foreground tracking-tight leading-tight">
              {title}
            </h1>
            <p className="hidden sm:block text-xs text-muted-foreground mt-0.5 truncate">
              {description}
            </p>
          </div>
        </div>

        <div className="flex items-center w-full sm:w-auto">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="flex-1 sm:w-[155px] h-9 text-xs font-medium rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl p-1">
                <SelectItem value="all" className="rounded-xl text-xs">All Categories</SelectItem>
                {ALL_EVENT_TYPES.map((t) => (
                  <SelectItem key={t} value={t} className="rounded-xl text-xs">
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
                className="bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-2xs rounded-full h-9 px-4 text-xs font-semibold flex items-center shrink-0 cursor-pointer whitespace-nowrap" 
                onClick={openCreateDialog}
              >
                <Plus className="size-3.5 mr-1.5 stroke-[2.5]" />
                Add Event
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Optional Month navigation row (used only if navigation not handled inside calendar grid) */}
      {showNavigation && currentMonth !== undefined && currentYear !== undefined && goToPrevMonth && goToNextMonth && (
        <div className="px-4 py-2.5 sm:px-6 sm:py-3 flex items-center justify-between bg-muted border-t border-border">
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
