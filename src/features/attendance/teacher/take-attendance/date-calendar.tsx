"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toKey } from "./date-utils";

// Desktop date picker: month grid with navigation, future and off-days disabled.
export function DateCalendar({
  date,
  viewMonth,
  onViewMonthChange,
  disableDates,
  onSelect,
}: {
  date: string;
  viewMonth: Date;
  onViewMonthChange: (month: Date) => void;
  disableDates: (d: Date) => boolean;
  onSelect: (key: string) => void;
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = toKey(today);
  const first = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
  const offset = first.getDay();
  const daysInMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate();
  const nextMonthDisabled =
    viewMonth.getFullYear() > today.getFullYear() ||
    (viewMonth.getFullYear() === today.getFullYear() && viewMonth.getMonth() >= today.getMonth());

  return (
    <div>
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-zinc-800">
        <span className="text-sm font-bold text-foreground">
          {viewMonth.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon"
            className="size-8 rounded-full border-slate-200/90 dark:border-zinc-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800"
            aria-label="Previous month"
            onClick={() => onViewMonthChange(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-8 rounded-full border-slate-200/90 dark:border-zinc-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800"
            aria-label="Next month"
            disabled={nextMonthDisabled}
            onClick={() => onViewMonthChange(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 pt-3 pb-1.5 text-center text-[11px] font-semibold text-muted-foreground">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const d = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), i + 1);
          const key = toKey(d);
          const disabled = disableDates(d);
          const isSelected = key === date;
          const isToday = key === todayKey;
          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              aria-label={d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
              onClick={() => onSelect(key)}
              className={cn(
                "h-9 sm:h-10 rounded-xl flex items-center justify-center relative transition-all tabular-nums",
                disabled
                  ? "text-muted-foreground/30 cursor-not-allowed"
                  : "cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800/60",
                isSelected && !isToday && "ring-2 ring-[#0D9488]/40 bg-[#E6F4F1]/60 dark:bg-[#0D9488]/15",
              )}
            >
              <span
                className={cn(
                  "text-xs sm:text-sm font-medium",
                  (isSelected || isToday) && isSelected
                    ? "size-7 rounded-full bg-[#0D9488] text-white font-bold flex items-center justify-center shadow-2xs text-xs"
                    : isToday
                    ? "size-7 rounded-full border border-[#0D9488]/50 text-[#0D9488] dark:text-[#2DD4BF] font-bold flex items-center justify-center text-xs"
                    : disabled
                    ? "text-muted-foreground/40"
                    : "text-foreground",
                )}
              >
                {d.getDate()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
