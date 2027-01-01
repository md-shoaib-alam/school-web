import React from "react";
import Image from "next/image";
import { ExternalLink, Settings2, Users, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { TenantSubscription, getPlanBadge, getStatusBadge } from "./types";

interface SchoolCardProps {
  tenant: TenantSubscription;
  onEdit: (tenant: TenantSubscription) => void;
}

export function SchoolCard({ tenant, onEdit }: SchoolCardProps) {
  const usedCount = Math.round((tenant.maxStudents || 100) * 0.7);
  const usedPct = Math.min(100, Math.round((usedCount / (tenant.maxStudents || 100)) * 100));

  return (
    <div className="bg-white dark:bg-zinc-900 text-foreground rounded-2xl p-4 sm:p-5 border border-slate-200/90 dark:border-zinc-800 shadow-2xs transition-colors flex flex-col justify-between">
      <div>
        {/* Top Header: Logo/Emblem, Title, @subdomain, More Actions */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-10 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center shrink-0 overflow-hidden">
              {tenant.logo ? (
                <Image
                  src={tenant.logo}
                  alt={tenant.name || "School"}
                  width={40}
                  height={40}
                  className="object-contain w-full h-full"
                />
              ) : (
                <span className="text-slate-500 dark:text-zinc-400 font-semibold text-xs">
                  {tenant.name?.slice(0, 2).toUpperCase() || "SC"}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-foreground leading-snug truncate" title={tenant.name}>
                {tenant.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs text-muted-foreground font-normal truncate">
                  /{tenant.slug || "school"}
                </span>
                {tenant.slug && (
                  <a
                    href={`https://schoolconnect.in/${tenant.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`https://schoolconnect.in/${tenant.slug}`}
                    className="text-muted-foreground/60 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shrink-0"
                  >
                    <ExternalLink className="size-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full text-muted-foreground hover:text-brand dark:hover:text-blue-400 hover:bg-brand/10 cursor-pointer shrink-0"
            onClick={() => onEdit(tenant)}
            title="Manage School"
          >
            <Settings2 className="size-4" />
          </Button>
        </div>

        {/* Badges: Plan & Status */}
        <div className="flex items-center gap-2 mt-3.5">
          {getPlanBadge(tenant.plan)}
          <div suppressHydrationWarning>
            {getStatusBadge(tenant.status, tenant.endDate)}
          </div>
        </div>

        {/* Info Boxes: Student Limits & License Expiry */}
        <div className="grid grid-cols-2 gap-2 mt-3.5">
          {/* Student Limit */}
          <div className="bg-slate-50/70 dark:bg-zinc-800/40 border border-slate-200/70 dark:border-zinc-800 rounded-xl p-2.5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <Users className="size-3.5 text-muted-foreground shrink-0" />
                <span className="text-[10px] text-muted-foreground font-medium truncate">Students</span>
              </div>
              <span className="text-[10px] font-semibold text-muted-foreground tabular-nums">{usedPct}%</span>
            </div>
            <p className="text-xs font-bold text-foreground leading-tight mt-1 truncate tabular-nums">
              {tenant.maxStudents?.toLocaleString() || 100}
            </p>
            <div className="w-full h-1.5 bg-slate-200/80 dark:bg-zinc-700/70 rounded-full overflow-hidden mt-1.5">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  usedPct > 90 ? "bg-rose-500" : "bg-brand"
                )}
                style={{ width: `${usedPct}%` }}
              />
            </div>
          </div>

          {/* License Expiry */}
          <div className="bg-slate-50/70 dark:bg-zinc-800/40 border border-slate-200/70 dark:border-zinc-800 rounded-xl p-2.5 flex flex-col justify-between">
            <div className="flex items-center gap-1.5 min-w-0">
              <Calendar className="size-3.5 text-muted-foreground shrink-0" />
              <span className="text-[10px] text-muted-foreground font-medium truncate">License Expiry</span>
            </div>
            <p className="text-xs font-bold text-foreground leading-tight mt-1 truncate tabular-nums" suppressHydrationWarning>
              {tenant.endDate ? format(new Date(tenant.endDate), "PP") : "No Expiry"}
            </p>
            <p className="text-[10px] text-muted-foreground truncate mt-1 tabular-nums">
              {tenant.startDate ? `Since ${format(new Date(tenant.startDate), "MMM yyyy")}` : "Active"}
            </p>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800">
        <Button
          variant="ghost"
          className="w-full h-9 rounded-full border border-brand/25 bg-brand/10 hover:bg-brand/15 hover:text-brand dark:hover:text-blue-200 text-brand dark:text-blue-300 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          onClick={() => onEdit(tenant)}
        >
          <Settings2 className="size-3.5" />
          <span>Manage Subscription</span>
        </Button>
      </div>
    </div>
  );
}
