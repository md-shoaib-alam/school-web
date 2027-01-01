import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Receipt,
  Building2,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  IndianRupee,
  BarChart3,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface MetricCardsProps {
  loading: boolean;
  totalActiveRevenue: number;
  activeCount: number;
  totalSubscriptions: number;
  churnedSubscriptions: number;
  expiredCount: number;
  cancelledCount: number;
  avgRevenuePerTenant: number;
  tenantCount: number;
  churnRate: number;
}

export function MetricCards({
  loading,
  totalActiveRevenue,
  activeCount,
  totalSubscriptions,
  churnedSubscriptions,
  expiredCount,
  cancelledCount,
  avgRevenuePerTenant,
  tenantCount,
  churnRate,
}: MetricCardsProps) {
  const [showStatsOnMobile, setShowStatsOnMobile] = useState(false);

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="border border-border rounded-2xl bg-card p-3 sm:p-4.5 shadow-2xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-1.5 mb-2 sm:mb-2.5">
                <Skeleton className="size-8 sm:size-9 rounded-xl shrink-0" />
                <Skeleton className="h-5 w-14 rounded-md" />
              </div>
              <Skeleton className="h-3.5 w-20 rounded-md" />
              <Skeleton className="h-6 sm:h-7 w-28 rounded-md mt-1.5" />
            </div>
            <Skeleton className="h-3 w-24 rounded-md mt-2" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2.5 sm:space-y-0">
      {/* Mobile Toggle Button */}
      <div className="block sm:hidden">
        <button
          type="button"
          onClick={() => setShowStatsOnMobile((prev) => !prev)}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-border bg-card hover:bg-muted/40 text-xs font-semibold text-foreground transition-all shadow-2xs cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="size-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200/50 dark:border-emerald-800/40">
              <BarChart3 className="size-3.5" />
            </div>
            <span className="font-semibold text-xs">Revenue Overview Stats</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
            <span>{showStatsOnMobile ? "Hide" : "Show"}</span>
            {showStatsOnMobile ? (
              <ChevronUp className="size-3.5 text-muted-foreground" />
            ) : (
              <ChevronDown className="size-3.5 text-muted-foreground" />
            )}
          </div>
        </button>
      </div>

      {/* Metric Cards Grid: Collapsible on Mobile, always visible on Desktop */}
      <div className={`${showStatsOnMobile ? "grid" : "hidden"} sm:grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4`}>
        {[
          {
            label: "Active Revenue",
            value: `₹${totalActiveRevenue.toLocaleString()}`,
            sub: `From ${activeCount} active subs`,
            tone: "text-foreground",
          },
          {
            label: "Subscriptions",
            value: String(totalSubscriptions),
            sub: `${activeCount} active · ${churnedSubscriptions} churned`,
            tone: "text-foreground",
          },
          {
            label: "ARPT",
            value: `₹${avgRevenuePerTenant.toLocaleString()}`,
            sub: `${tenantCount} tenants average`,
            tone: "text-foreground",
          },
          {
            label: "Churn",
            value: `${churnRate}%`,
            sub: `${expiredCount} expired · ${cancelledCount} cancelled`,
            tone: churnRate > 0 ? "text-rose-600 dark:text-rose-400" : "text-foreground",
          },
        ].map((card) => (
          <div
            key={card.label}
            className="border border-slate-200/90 dark:border-zinc-800 rounded-2xl bg-card px-4 py-3.5 shadow-2xs flex flex-col justify-between gap-1"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground truncate">
              {card.label}
            </p>
            <p className={`text-xl sm:text-2xl font-bold tracking-tight tabular-nums leading-tight ${card.tone}`}>
              {card.value}
            </p>
            <p className="text-[11px] text-muted-foreground truncate">
              {card.sub}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
