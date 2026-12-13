"use client";

import { CalendarDays, Loader2, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ALL_DAYS, DAY_LABELS, DAY_FULL_LABELS } from "./constants";

interface WorkingDaysDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  draft: string[];
  setDraft: (days: string[]) => void;
  onSave: () => void;
  saving: boolean;
}

export function WorkingDaysDialog({
  open,
  onOpenChange,
  draft,
  setDraft,
  onSave,
  saving,
}: WorkingDaysDialogProps) {
  const toggleDay = (day: string) => {
    if (draft.includes(day)) {
      setDraft(draft.filter((d) => d !== day));
    } else {
      setDraft([...draft, day]);
    }
  };

  const applyPreset = (preset: string[]) => {
    setDraft([...preset]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl p-4 sm:p-6 border-slate-200/90 dark:border-zinc-800 shadow-xl">
        <DialogHeader className="space-y-1 text-left">
          <DialogTitle className="flex items-center gap-2.5 text-base font-bold pr-6">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300">
              <Settings className="size-4" aria-hidden="true" />
            </span>
            Working Days Configuration
          </DialogTitle>
          <DialogDescription className="sr-only">
            Select working days for the timetable.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 sm:gap-2 py-1 sm:py-2">
          {ALL_DAYS.map((day) => {
            const isSelected = draft.includes(day);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={isSelected}
                aria-label={DAY_FULL_LABELS[day]}
                onClick={() => toggleDay(day)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[64px] sm:min-h-[76px] p-1.5 sm:p-2 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#0D9488]/60 bg-[#E6F4F1]/60 dark:bg-teal-950/30 text-[#0D9488] dark:text-teal-300 shadow-2xs"
                    : "border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
                }`}
              >
                <CalendarDays
                  className={`size-4 sm:size-4.5 ${isSelected ? "text-[#0D9488] dark:text-teal-400" : "text-slate-300 dark:text-zinc-600"}`}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-bold uppercase tracking-wider leading-none mt-0.5">
                  {DAY_LABELS[day]}
                </span>
                <span
                  className={`text-[9.5px] font-medium leading-none mt-0.5 ${
                    isSelected ? "text-[#0D9488]/80 dark:text-teal-400/80" : "text-slate-400"
                  }`}
                >
                  {isSelected ? "On" : "Off"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick presets */}
        <div className="space-y-2.5 pt-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Quick Presets
          </p>
          {/* Helper: compare two day arrays regardless of order */}
          {(() => {
            const MON_FRI = ["monday", "tuesday", "wednesday", "thursday", "friday"];
            const MON_SAT = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
            const SUN_THU = ["sunday", "monday", "tuesday", "wednesday", "thursday"];
            const SAT_THU = ["saturday", "sunday", "monday", "tuesday", "wednesday", "thursday"];
            const sorted = (arr: string[]) => arr.toSorted().join(",");
            const draftSorted = sorted(draft);
            const isActive = (preset: string[]) => draftSorted === sorted(preset);
            const baseClass = "h-7 sm:h-8 rounded-full px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-medium shadow-2xs cursor-pointer transition-colors";
            const activeClass = "border-[#0D9488]/50 bg-[#E6F4F1] text-[#0D9488] hover:bg-[#d5ece7] hover:text-[#0F766E] dark:border-teal-700 dark:bg-teal-950/50 dark:text-teal-300";

            return (
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={`${baseClass} ${isActive(MON_FRI) ? activeClass : ""}`}
                  onClick={() => applyPreset(MON_FRI)}
                >
                  Mon-Fri (5-day)
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={`${baseClass} ${isActive(MON_SAT) ? activeClass : ""}`}
                  onClick={() => applyPreset(MON_SAT)}
                >
                  Mon-Sat (6-day)
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={`${baseClass} ${isActive(SUN_THU) ? activeClass : ""}`}
                  onClick={() => applyPreset(SUN_THU)}
                >
                  Sun-Thu (Middle East)
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={`${baseClass} ${isActive(SAT_THU) ? activeClass : ""}`}
                  onClick={() => applyPreset(SAT_THU)}
                >
                  Sat-Thu (Fri Off)
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={`${baseClass} ${isActive(ALL_DAYS) ? activeClass : ""}`}
                  onClick={() => applyPreset(ALL_DAYS)}
                >
                  All 7 Days
                </Button>
              </div>
            );
          })()}
        </div>

        <DialogFooter className="gap-2 pt-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
            className="h-9 rounded-full px-5 text-xs font-semibold border-slate-200/90 dark:border-zinc-700 cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="h-9 rounded-full px-5 text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-2xs cursor-pointer"
          >
            {saving && (
              <Loader2 className="size-3.5 mr-1.5 animate-spin" />
            )}
            {saving
              ? "Saving..."
              : `Save ${draft.length} Working ${draft.length === 1 ? "Day" : "Days"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
