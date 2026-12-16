"use client";

import { cn } from "@/lib/utils";
import { toKey } from "./date-utils";

// Mobile date picker: the current Monday-to-Sunday week as tall tiles.
export function DateStrip({
  date,
  disableDates,
  onSelect,
}: {
  date: string;
  disableDates: (d: Date) => boolean;
  onSelect: (key: string) => void;
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = toKey(today);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - ((today.getDay() + 6) % 7) + i);
    return d;
  });

  return (
    <div className="grid grid-cols-7 gap-1.5">
      {week.map(d => {
        const key = toKey(d);
        const disabled = disableDates(d);
        const isSelected = key === date;
        return (
          <button
            key={key}
            type="button"
            disabled={disabled}
            aria-pressed={isSelected}
            aria-label={d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
            onClick={() => onSelect(key)}
            className={cn(
              "grid aspect-[5/6] place-items-center rounded-xl border transition-all cursor-pointer tabular-nums",
              isSelected
                ? "border-[#0D9488] bg-[#0D9488] text-white shadow-2xs"
                : disabled
                  ? "border-slate-200/60 dark:border-zinc-800/60 bg-slate-50/40 dark:bg-zinc-900/40 text-muted-foreground/35 cursor-not-allowed"
                  : "border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-800/40 text-foreground hover:bg-[#E6F4F1]/50 hover:border-[#0D9488]/30",
              !isSelected && key === todayKey && "ring-1 ring-[#0D9488]/50",
            )}
          >
            <span className="sr-only">
              {d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
            </span>
            <span aria-hidden="true" className="flex flex-col items-center gap-0.5">
              <span className={cn("text-[10px] font-medium", isSelected ? "text-teal-50" : "text-muted-foreground")}>
                {d.toLocaleDateString("en-US", { weekday: "short" })}
              </span>
              <span className="text-sm font-bold">{d.getDate()}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
