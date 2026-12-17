import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarDays } from "lucide-react";
import { ALL_DAYS, DayKey } from "./types";

interface WorkingDaysSettingsCardProps {
  workingDays: Set<DayKey>;
  onToggleDay: (dayKey: DayKey) => void;
  onQuickSelect: (days: DayKey[]) => void;
}

export function WorkingDaysSettingsCard({
  workingDays,
  onToggleDay,
  onQuickSelect,
}: WorkingDaysSettingsCardProps) {
  return (
    <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs py-0 gap-0">
      <CardHeader className="p-4 sm:p-5 pb-3 flex flex-row items-center justify-between gap-2 space-y-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
            <CalendarDays className="size-4" aria-hidden="true" />
          </span>
          <CardTitle className="text-sm sm:text-base font-semibold truncate">Working Days</CardTitle>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums shrink-0">
          {workingDays.size} / 7
        </span>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 pt-0 space-y-3.5">
        <div className="grid grid-cols-2 min-[380px]:grid-cols-3 sm:grid-cols-4 gap-2">
          {ALL_DAYS.map((day) => {
            const isSelected = workingDays.has(day.key);
            const isLastSelected = isSelected && workingDays.size <= 1;

            return (
              <label
                key={day.key}
                className={`
                  flex items-center gap-2 px-2.5 py-2 rounded-xl border cursor-pointer transition-colors min-w-0
                  ${
                    isSelected
                      ? "border-[#0D9488]/50 bg-[#E6F4F1]/50 dark:bg-teal-950/20"
                      : "border-slate-200/80 dark:border-zinc-800 hover:bg-muted/50"
                  }
                  ${isLastSelected && !isSelected ? "opacity-50 pointer-events-none" : ""}
                `}
              >
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => onToggleDay(day.key)}
                  disabled={isLastSelected && isSelected}
                  className="size-3.5 data-[state=checked]:bg-[#0D9488] data-[state=checked]:border-[#0D9488] shrink-0"
                />
                <span className="text-xs font-medium text-foreground truncate">
                  {day.label}
                </span>
              </label>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap text-xs text-muted-foreground pt-1 border-t border-slate-100 dark:border-zinc-800/80">
          <span className="mr-1">Quick select:</span>
          {([
            ["Mon–Fri", ["monday", "tuesday", "wednesday", "thursday", "friday"]],
            ["Mon–Sat", ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]],
            ["Sun–Thu", ["sunday", "monday", "tuesday", "wednesday", "thursday"]],
          ] as [string, DayKey[]][]).map(([label, days]) => (
            <button
              key={label}
              type="button"
              onClick={() => onQuickSelect(days)}
              className="rounded-full bg-[#E6F4F1]/70 dark:bg-teal-950/50 text-[#0D9488] dark:text-teal-300 hover:bg-[#E6F4F1] px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              {label}
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
