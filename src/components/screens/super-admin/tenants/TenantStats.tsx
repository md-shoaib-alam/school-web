import { memo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  Ban,
  ArrowUp,
  ArrowDown,
  Minus,
  ChevronDown,
  ChevronUp,
  BarChart3,
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ReactNode;
  iconBg: string;
  cardBg: string;
  cardBorder: string;
  trendText?: string;
  trendType?: "up" | "down" | "neutral";
}

const StatCard = memo(function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconBg,
  cardBg,
  cardBorder,
  trendText,
  trendType = "neutral",
}: StatCardProps) {
  return (
    <div className="rounded-2xl p-3 sm:p-4 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs transition-all">
      <div className="flex items-center gap-3">
        <div className={`size-9 sm:size-10 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase truncate">
            {title}
          </p>
          <div className="flex flex-wrap items-baseline gap-1.5 mt-0.5">
            <span className="text-lg sm:text-2xl font-bold tracking-tight text-foreground tabular-nums leading-none">
              {value}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

interface TenantStatsProps {
  stats: {
    total: number;
    active: number;
    trial: number;
    suspended: number;
  };
}

export function TenantStats({ stats }: TenantStatsProps) {
  const [showStatsOnMobile, setShowStatsOnMobile] = useState(false);

  return (
    <div className="space-y-2.5 sm:space-y-0">
      {/* Mobile Toggle Button */}
      <div className="block sm:hidden">
        <button
          type="button"
          onClick={() => setShowStatsOnMobile((prev) => !prev)}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-foreground shadow-2xs cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <span className="size-6 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center">
              <BarChart3 className="size-3.5" />
            </span>
            <span>Overview ({stats.total} Schools)</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <span>{showStatsOnMobile ? "Hide" : "Show"}</span>
            {showStatsOnMobile ? (
              <ChevronUp className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </div>
        </button>
      </div>

      {/* 4 Stat Cards: Collapsible on Mobile, always visible in 4-column grid on desktop */}
      <div className={`${showStatsOnMobile ? "grid" : "hidden"} sm:grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5`}>
        <StatCard
          title="TOTAL SCHOOLS"
          value={stats.total}
          subtitle="All registered schools"
          icon={<Building2 className="size-4 sm:size-4.5 text-[#0D9488] dark:text-[#2DD4BF]" />}
          iconBg="bg-[#E6F4F1] dark:bg-[#0D9488]/20"
          cardBg=""
          cardBorder=""
        />
        <StatCard
          title="ACTIVE"
          value={stats.active}
          subtitle="Operational"
          icon={<CheckCircle2 className="size-4 sm:size-4.5 text-emerald-600 dark:text-emerald-400" />}
          iconBg="bg-emerald-50 dark:bg-emerald-950/40"
          cardBg=""
          cardBorder=""
        />
        <StatCard
          title="TRIAL"
          value={stats.trial}
          subtitle="In trial period"
          icon={<Clock className="size-4 sm:size-4.5 text-amber-600 dark:text-amber-400" />}
          iconBg="bg-amber-50 dark:bg-amber-950/40"
          cardBg=""
          cardBorder=""
        />
        <StatCard
          title="SUSPENDED"
          value={stats.suspended}
          subtitle="Suspended"
          icon={<Ban className="size-4 sm:size-4.5 text-rose-600 dark:text-rose-400" />}
          iconBg="bg-rose-50 dark:bg-rose-950/40"
          cardBg=""
          cardBorder=""
        />
      </div>
    </div>
  );
}
