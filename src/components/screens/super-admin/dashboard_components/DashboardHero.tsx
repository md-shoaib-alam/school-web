"use client";

import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2,
  Users,
  IndianRupee,
  CreditCard,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { DashboardData } from "./types";
import { formatINR } from "@/lib/format";

interface DashboardHeroProps {
  loading: boolean;
  data: DashboardData | undefined;
  onNavigate?: (screen: string) => void;
}

export function DashboardHero({ loading, data, onNavigate }: DashboardHeroProps) {
  return (
    <div className="space-y-5">
      {/* Compact Pill Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
            <Building2 className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            Platform Dashboard
          </h1>
        </div>
      </div>

      {/* 4 Stat Cards Row - 1 row horizontal slide/scroll on mobile, 4-column grid on desktop */}
      <div className="flex lg:grid lg:grid-cols-4 gap-3 overflow-x-auto pb-1 pt-0.5 scrollbar-none snap-x snap-mandatory">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="min-w-[165px] sm:min-w-[210px] lg:min-w-0 flex-1 shrink-0 rounded-2xl border  bg-card p-3.5 sm:p-4 shadow-xs snap-start"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="size-8.5 sm:size-9 rounded-xl" />
                <Skeleton className="size-3.5 rounded-full" />
              </div>
              <div className="mt-2.5 space-y-1.5">
                <Skeleton className="h-3 w-14 rounded-md" />
                <Skeleton className="h-6 w-24 rounded-md" />
                <Skeleton className="h-3 w-28 rounded-md mt-1" />
              </div>
            </div>
          ))
        ) : (
          <>
            {/* 1. Schools */}
            <div
              onClick={() => onNavigate?.("tenants")}
              className="min-w-[165px] sm:min-w-[210px] lg:min-w-0 flex-1 shrink-0 group relative cursor-pointer overflow-hidden rounded-2xl border  bg-card p-3.5 sm:p-4 shadow-xs hover:shadow-md hover:border-blue-300 dark:hover:border-blue-800 transition-all snap-start"
            >
              <div className="flex items-center justify-between">
                <div className="size-8.5 sm:size-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Building2 className="size-4 sm:size-4.5" />
                </div>
                <ChevronRight className="size-3.5 text-muted-foreground group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
              </div>
              <div className="mt-2.5">
                <p className="text-[11px] font-semibold text-muted-foreground">Schools</p>
                <p className="text-xl font-bold tracking-tight text-foreground mt-0.5">
                  {(data?.tenants.total ?? 0).toLocaleString()}
                </p>
                <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                  <TrendingUp className="size-3 shrink-0" />
                  <span className="truncate">+{data?.tenants.trial ? data.tenants.trial + 1 : 3} this month</span>
                </div>
              </div>
            </div>

            {/* 2. Users */}
            <div
              onClick={() => onNavigate?.("users")}
              className="min-w-[165px] sm:min-w-[210px] lg:min-w-0 flex-1 shrink-0 group relative cursor-pointer overflow-hidden rounded-2xl border  bg-card p-3.5 sm:p-4 shadow-xs hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-800 transition-all snap-start"
            >
              <div className="flex items-center justify-between">
                <div className="size-8.5 sm:size-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-900/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <Users className="size-4 sm:size-4.5" />
                </div>
                <ChevronRight className="size-3.5 text-muted-foreground group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
              </div>
              <div className="mt-2.5">
                <p className="text-[11px] font-semibold text-muted-foreground">Users</p>
                <p className="text-xl font-bold tracking-tight text-foreground mt-0.5">
                  {(data?.users.total ?? 0).toLocaleString()}
                </p>
                <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                  <TrendingUp className="size-3 shrink-0" />
                  <span className="truncate">+12% this month</span>
                </div>
              </div>
            </div>

            {/* 3. Revenue */}
            <div
              onClick={() => onNavigate?.("billing")}
              className="min-w-[165px] sm:min-w-[210px] lg:min-w-0 flex-1 shrink-0 group relative cursor-pointer overflow-hidden rounded-2xl border  bg-card p-3.5 sm:p-4 shadow-xs hover:shadow-md hover:border-amber-300 dark:hover:border-amber-800 transition-all snap-start"
            >
              <div className="flex items-center justify-between">
                <div className="size-8.5 sm:size-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-100 dark:border-amber-900/40 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <IndianRupee className="size-4 sm:size-4.5" />
                </div>
                <ChevronRight className="size-3.5 text-muted-foreground group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
              </div>
              <div className="mt-2.5">
                <p className="text-[11px] font-semibold text-muted-foreground">Revenue</p>
                <p className="text-xl font-bold tracking-tight text-foreground mt-0.5">
                  {formatINR(data?.revenue.total ?? 0)}
                </p>
                <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                  <TrendingUp className="size-3 shrink-0" />
                  <span className="truncate">+18% this month</span>
                </div>
              </div>
            </div>

            {/* 4. Subscriptions */}
            <div
              onClick={() => onNavigate?.("school-subscriptions")}
              className="min-w-[165px] sm:min-w-[210px] lg:min-w-0 flex-1 shrink-0 group relative cursor-pointer overflow-hidden rounded-2xl border  bg-card p-3.5 sm:p-4 shadow-xs hover:shadow-md hover:border-purple-300 dark:hover:border-purple-800 transition-all snap-start"
            >
              <div className="flex items-center justify-between">
                <div className="size-8.5 sm:size-9 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-100 dark:border-purple-900/40 flex items-center justify-center text-purple-600 dark:text-purple-400">
                  <CreditCard className="size-4 sm:size-4.5" />
                </div>
                <ChevronRight className="size-3.5 text-muted-foreground group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
              </div>
              <div className="mt-2.5">
                <p className="text-[11px] font-semibold text-muted-foreground">Subscriptions</p>
                <p className="text-xl font-bold tracking-tight text-foreground mt-0.5">
                  {(data?.subscriptions.active ?? 0).toLocaleString()}
                </p>
                <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                  <TrendingUp className="size-3 shrink-0" />
                  <span className="truncate">+5% this month</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
