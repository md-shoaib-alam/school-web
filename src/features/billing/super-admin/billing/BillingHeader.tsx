import { Button } from "@/components/ui/button";
import { RefreshCw, IndianRupee } from "lucide-react";
import { cn } from "@/lib/utils";

interface BillingHeaderProps {
  onRefresh: () => void;
  loading?: boolean;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function BillingHeader({
  onRefresh,
  loading = false,
  activeTab,
  onTabChange,
}: BillingHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-4 place-items-center text-brand dark:text-blue-400 shrink-0">
            <IndianRupee className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            Billing &amp; Revenue
          </h1>
        </div>

        <Button
          variant="outline"
          size="icon"
          disabled={loading}
          onClick={onRefresh}
          aria-label="Refresh billing"
          className="sm:hidden size-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-brand/10 hover:text-brand dark:hover:text-blue-300 text-foreground shadow-2xs shrink-0 cursor-pointer"
        >
          <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="relative grid grid-cols-2 h-9 w-full sm:w-auto sm:min-w-[260px] rounded-full border border-border bg-muted p-0.5">
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-brand shadow-2xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              activeTab === "parent" ? "translate-x-full" : "translate-x-0",
            )}
          />
          {([
            { value: "school", label: "School Revenue" },
            { value: "parent", label: "Parent Revenue" },
          ] as const).map((tab) => {
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => onTabChange(tab.value)}
                className={cn(
                  "relative z-10 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer",
                  active
                    ? "text-white"
                    : "text-muted-foreground hover:text-foreground hover:bg-slate-200/70 dark:hover:bg-white/[0.07]",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={loading}
          onClick={onRefresh}
          className="hidden sm:inline-flex h-9 px-3.5 rounded-full text-xs font-semibold gap-1.5 border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-brand/10 hover:text-brand dark:hover:text-blue-300 text-foreground shadow-2xs shrink-0 cursor-pointer"
        >
          <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </Button>
      </div>
    </div>
  );
}
