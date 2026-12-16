import { Button } from "@/components/ui/button";
import { RefreshCw, IndianRupee } from "lucide-react";

interface BillingHeaderProps {
  onRefresh: () => void;
  loading?: boolean;
}

export function BillingHeader({
  onRefresh,
  loading = false,
}: BillingHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
        <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
          <IndianRupee className="size-3.5" />
        </span>
        <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
          Billing &amp; Revenue
        </h1>
      </div>

      <Button
        variant="outline"
        size="sm"
        disabled={loading}
        onClick={onRefresh}
        className="h-9 px-3.5 rounded-full text-xs font-semibold gap-1.5 border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-[#E6F4F1]/60 hover:text-[#0F766E] text-foreground shadow-2xs shrink-0 cursor-pointer"
      >
        <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
        <span className="hidden xs:inline">Refresh</span>
      </Button>
    </div>
  );
}
