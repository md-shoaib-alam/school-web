import { CreditCard, LayoutGrid, List } from "lucide-react";
import { cn } from "@/lib/utils";

interface SubscriptionHeroProps {
  viewMode: "table" | "grid";
  onViewModeChange: (mode: "table" | "grid") => void;
}

export function SubscriptionHero({
  viewMode,
  onViewModeChange,
}: SubscriptionHeroProps) {
  const isTable = viewMode === "table";

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
        <span className="grid size-4 place-items-center text-brand dark:text-blue-400 shrink-0">
          <CreditCard className="size-3.5" />
        </span>
        <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
          School Subscriptions
        </h1>
      </div>

      {/* Gliding View Mode Toggle (Desktop) */}
      <div
        role="group"
        aria-label="View mode"
        className="hidden sm:inline-grid grid-cols-2 items-center relative rounded-full border border-slate-200/90 dark:border-zinc-800 bg-slate-100/90 dark:bg-zinc-900 p-0.5 h-9 shadow-2xs shrink-0"
      >
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-brand shadow-2xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            isTable ? "translate-x-full" : "translate-x-0"
          )}
        />
        <button
          type="button"
          onClick={() => onViewModeChange("grid")}
          aria-pressed={!isTable}
          className={cn(
            "relative z-10 inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-full text-xs font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap",
            !isTable
              ? "text-white"
              : "text-muted-foreground hover:text-foreground hover:bg-slate-200/70 dark:hover:bg-white/[0.07]"
          )}
        >
          <LayoutGrid className="size-3.5 shrink-0" />
          <span>Grid</span>
        </button>
        <button
          type="button"
          onClick={() => onViewModeChange("table")}
          aria-pressed={isTable}
          className={cn(
            "relative z-10 inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-full text-xs font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap",
            isTable
              ? "text-white"
              : "text-muted-foreground hover:text-foreground hover:bg-slate-200/70 dark:hover:bg-white/[0.07]"
          )}
        >
          <List className="size-3.5 shrink-0" />
          <span>List</span>
        </button>
      </div>
    </div>
  );
}
