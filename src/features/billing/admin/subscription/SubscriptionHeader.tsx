"use client";

import { Button } from "@/components/ui/button";

export type SubscriptionStatus = "active" | "trial" | "paused" | "expired" | "cancelled";

interface SubscriptionHeaderProps {
  schoolName: string;
  logoUrl?: string | null;
  planName: string;
  status: SubscriptionStatus;
  renewal: Date | null;
  onManagePlan: () => void;
}

const fmt = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const statusDot: Record<SubscriptionStatus, string> = {
  trial: "bg-amber-500",
  active: "bg-emerald-500",
  paused: "bg-rose-500",
  expired: "bg-amber-500",
  cancelled: "bg-amber-500",
};

const statusBadge: Record<SubscriptionStatus, string> = {
  trial: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  active: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  paused: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  expired: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  cancelled: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
};

const statusLabel: Record<SubscriptionStatus, string> = {
  trial: "Trial",
  active: "Active",
  paused: "Suspended",
  expired: "Expired",
  cancelled: "Cancelled",
};

export default function SubscriptionHeader({
  schoolName,
  logoUrl,
  planName,
  status,
  renewal,
  onManagePlan,
}: SubscriptionHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card px-4 py-3.5 sm:px-5 sm:py-4 shadow-2xs">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="size-11 rounded-2xl border border-border/80 bg-muted overflow-hidden shrink-0">
          <img
            src={logoUrl || "/test.webp"}
            alt={schoolName}
            className="size-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <h2 className="text-[15px] sm:text-base font-bold tracking-tight leading-tight text-foreground truncate">
            {schoolName}
          </h2>
          <div className="mt-1.5 flex items-center gap-2 flex-wrap text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${statusBadge[status]}`}
            >
              <span className={`size-1.5 rounded-full ${statusDot[status]}`} aria-hidden />
              {statusLabel[status]}
            </span>
            <span className="inline-flex items-center rounded-full border border-border/80 bg-muted/50 px-2.5 py-0.5 text-[11px] font-medium text-foreground whitespace-nowrap">
              {planName}
            </span>
            {renewal && (
              <span className="text-muted-foreground tabular-nums whitespace-nowrap" suppressHydrationWarning>
                {status === "expired" ? "Expired" : "Expires"} {fmt(renewal)}
              </span>
            )}
          </div>
        </div>
      </div>
      <Button
        onClick={onManagePlan}
        className="shrink-0 h-9 px-5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer self-start sm:self-center"
      >
        Manage Plan
      </Button>
    </div>
  );
}
