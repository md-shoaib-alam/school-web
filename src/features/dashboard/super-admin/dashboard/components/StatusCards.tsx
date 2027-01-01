"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2,
  Users,
  Zap,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  IndianRupee,
  FileDown,
  UserCog,
  ClipboardList,
  ChevronRight,
  ChevronDown,
  TrendingUp,
  BarChart2,
  ArrowRight,
} from "lucide-react";
import { useState, useEffect } from "react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { DashboardData, userChartConfig } from "./types";

interface StatusCardsProps {
  loading: boolean;
  data: DashboardData | undefined;
  onNavigate: (screen: string) => void;
}

// Visual colors matching reference image
const ROLE_COLORS: Record<string, string> = {
  Students: "#3B82F6", // bright blue
  Teachers: "#10B981", // emerald
  Parents: "#F59E0B",  // amber
  Admins: "#8B5CF6",   // purple
};

export function StatusCards({ loading, data, onNavigate }: StatusCardsProps) {
  const [recharts, setRecharts] = useState<typeof import("recharts") | null>(null);

  useEffect(() => {
    import("recharts").then(setRecharts);
  }, []);

  const totalUsers = data?.users.total || 0;
  const userDistributionData = data
    ? [
        { name: "Students", value: data.users.students, fill: ROLE_COLORS.Students },
        { name: "Teachers", value: data.users.teachers, fill: ROLE_COLORS.Teachers },
        { name: "Parents", value: data.users.parents, fill: ROLE_COLORS.Parents },
        { name: "Admins", value: data.users.admins, fill: ROLE_COLORS.Admins },
      ]
    : [];

  const totalTenantsRaw = data?.tenants.total ?? 0;
  const totalTenants = totalTenantsRaw || 1;
  const activeCount = data?.tenants.active ?? 0;
  const trialCount = data?.tenants.trial ?? 0;
  const suspendedCount = data?.tenants.suspended ?? 0;
  const activePct = Math.round((activeCount / totalTenants) * 100);
  const trialPct = Math.round((trialCount / totalTenants) * 100);
  const suspendedPct = Math.round((suspendedCount / totalTenants) * 100);

  const tenantStatusData = [
    { name: "Active", value: activeCount, fill: "#10B981" },
    { name: "Trial", value: trialCount, fill: "#0A61EE" },
    { name: "Suspended", value: suspendedCount, fill: "#F43F5E" },
  ].filter((d) => d.value > 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4 items-stretch">
      {/* 1. Tenant Status */}
      <Card className="md:col-span-1 xl:col-span-3 border border-slate-200/90 dark:border-zinc-800 bg-card rounded-2xl shadow-2xs p-4 sm:p-5 h-full flex flex-col gap-3">
        <CardHeader className="p-0 flex flex-row items-center justify-between space-y-0 gap-2">
          <CardTitle className="text-[15px] font-bold flex items-center gap-2 text-foreground min-w-0">
            <div className="size-6 rounded-lg bg-brand/10 flex items-center justify-center text-brand dark:text-blue-400 shrink-0">
              <Building2 className="size-3.5" />
            </div>
            <span className="truncate">Tenant Status</span>
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate("tenants")}
            className="text-xs font-semibold text-brand hover:text-brand hover:bg-brand/10 dark:text-blue-400 dark:hover:bg-brand/15 h-7 px-2.5 rounded-full cursor-pointer shrink-0"
          >
            View All
          </Button>
        </CardHeader>
        <CardContent className="p-0 flex flex-col flex-1 justify-between gap-3">
          {loading || !recharts ? (
            <div className="flex flex-col items-center gap-4 flex-1 justify-center">
              <div className="size-[144px] rounded-full border-[18px] border-muted animate-pulse flex items-center justify-center">
                <div className="flex flex-col items-center gap-1">
                  <Skeleton className="h-5 w-8 rounded-md" />
                  <Skeleton className="h-2.5 w-12 rounded-md" />
                </div>
              </div>
              <div className="w-full space-y-2">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-9 w-full rounded-xl" />
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Compact Tenant Status Donut */}
              <div className="relative mx-auto w-[148px] h-[148px] flex items-center justify-center">
                <ChartContainer
                  config={{
                    Active: { label: "Active", color: "#10B981" },
                    Trial: { label: "Trial", color: "#0A61EE" },
                    Suspended: { label: "Suspended", color: "#F43F5E" },
                  }}
                  className="relative z-10 h-[148px] w-[148px]"
                >
                  {(() => {
                    const { PieChart, Pie, Cell } = recharts;
                    const chartData =
                      tenantStatusData.length > 0
                        ? tenantStatusData
                        : [{ name: "None", value: 1, fill: "var(--muted)" }];
                    return (
                      <PieChart>
                        <Pie
                          data={chartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={46}
                          outerRadius={66}
                          paddingAngle={tenantStatusData.length > 1 ? 3 : 0}
                          dataKey="value"
                          nameKey="name"
                          stroke="none"
                        >
                          {chartData.map((item) => (
                            <Cell key={item.name} fill={item.fill} />
                          ))}
                        </Pie>
                        {tenantStatusData.length > 0 && (
                          <ChartTooltip
                          wrapperStyle={{ zIndex: 30 }}
                          content={<ChartTooltipContent />}
                        />
                        )}
                      </PieChart>
                    );
                  })()}
                </ChartContainer>

                <div className="absolute inset-0 z-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-extrabold text-foreground tabular-nums leading-none">
                    {totalTenantsRaw}
                  </span>
                  <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground mt-1">
                    Schools
                  </span>
                </div>
              </div>

              {/* Compact Status Rows */}
              <div className="space-y-2 w-full">
                {[
                  {
                    label: "Active",
                    count: activeCount,
                    pct: activePct,
                    icon: <CheckCircle2 className="size-3.5" />,
                    row: "bg-emerald-500/[0.06] border-emerald-500/20",
                    iconBg: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                    badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
                  },
                  {
                    label: "Trial",
                    count: trialCount,
                    pct: trialPct,
                    icon: <Clock className="size-3.5" />,
                    row: "bg-brand/[0.06] border-brand/20",
                    iconBg: "bg-brand/15 text-brand dark:text-blue-400",
                    badge: "bg-brand/15 text-brand dark:text-blue-300",
                  },
                  {
                    label: "Suspended",
                    count: suspendedCount,
                    pct: suspendedPct,
                    icon: <AlertTriangle className="size-3.5" />,
                    row: "bg-rose-500/[0.06] border-rose-500/20",
                    iconBg: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
                    badge: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border ${item.row}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`size-6 rounded-lg flex items-center justify-center shrink-0 ${item.iconBg}`}>
                        {item.icon}
                      </span>
                      <span className="text-xs font-semibold text-foreground whitespace-nowrap">
                        {item.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                      <span className="text-sm font-bold text-foreground">{item.count}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[34px] text-center ${item.badge}`}>
                        {item.pct}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* 2. User Distribution */}
      <Card className="md:col-span-2 xl:col-span-6 order-first xl:order-none border border-slate-200/90 dark:border-zinc-800 bg-card rounded-2xl shadow-2xs p-4 sm:p-5 h-full flex flex-col gap-3">
        <CardHeader className="p-0 flex flex-row items-center justify-between space-y-0 gap-2">
          <CardTitle className="text-[15px] font-bold flex items-center gap-2 text-foreground min-w-0">
            <div className="size-6 rounded-lg bg-brand/10 flex items-center justify-center text-brand dark:text-blue-400 shrink-0">
              <Users className="size-3.5" />
            </div>
            <span className="truncate">User Distribution</span>
          </CardTitle>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-border/80 bg-muted/40 text-foreground whitespace-nowrap shrink-0">
            All Schools <ChevronDown className="size-3 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent className="p-0 flex flex-col justify-between flex-1 gap-3">
          {loading || !recharts ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-7 py-2">
              {/* Left Donut Placeholder */}
              <div className="w-[216px] shrink-0 flex items-center justify-center">
                <div className="relative size-[200px] rounded-full border-[22px] border-muted flex items-center justify-center animate-pulse">
                  <div className="flex flex-col items-center gap-1">
                    <Skeleton className="h-6 w-14 rounded-md" />
                    <Skeleton className="h-2.5 w-16 rounded-md" />
                  </div>
                </div>
              </div>

              {/* Right Role List Breakdown Skeleton */}
              <div className="w-full sm:w-[248px] shrink-0 space-y-2.5">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-3 py-2 rounded-2xl border border-border/70 bg-muted"
                  >
                    <div className="flex items-center gap-2">
                      <Skeleton className="size-7 rounded-xl shrink-0" />
                      <Skeleton className="h-3.5 w-16 rounded-md" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-4 w-8 rounded-md" />
                      <Skeleton className="h-4 w-8 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-7 py-1">
              {/* Left Donut with center total */}
              <div className="relative w-[216px] shrink-0 flex items-center justify-center">
                <ChartContainer config={userChartConfig} className="relative z-10 h-[216px] w-[216px]">
                  {(() => {
                    const { PieChart, Pie, Cell } = recharts;
                    return (
                      <PieChart>
                        <Pie
                          data={userDistributionData}
                          cx="50%"
                          cy="50%"
                          innerRadius={66}
                          outerRadius={96}
                          paddingAngle={3}
                          dataKey="value"
                          nameKey="name"
                          stroke="none"
                        >
                          {userDistributionData.map((item) => (
                            <Cell key={item.name} fill={item.fill} />
                          ))}
                        </Pie>
                        <ChartTooltip
                          wrapperStyle={{ zIndex: 30 }}
                          content={<ChartTooltipContent />}
                        />
                      </PieChart>
                    );
                  })()}
                </ChartContainer>

                <div className="absolute inset-0 z-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-extrabold text-foreground tabular-nums tracking-tight">
                    {totalUsers.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mt-0.5">
                    Total Users
                  </span>
                </div>
              </div>

              {/* Right Role List Breakdown */}
              <div className="w-full sm:w-[248px] shrink-0 space-y-2.5">
                {[
                  {
                    name: "Students",
                    count: data?.users.students ?? 0,
                    icon: "student",
                    bg: "bg-blue-50/80 dark:bg-blue-950/30 border-blue-100/80 dark:border-blue-900/40 text-blue-600 dark:text-blue-400",
                    badgeBg: "bg-blue-100/70 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300",
                    iconBg: "bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-300",
                  },
                  {
                    name: "Teachers",
                    count: data?.users.teachers ?? 0,
                    icon: "teacher",
                    bg: "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-100/80 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400",
                    badgeBg: "bg-emerald-100/70 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-300",
                    iconBg: "bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300",
                  },
                  {
                    name: "Parents",
                    count: data?.users.parents ?? 0,
                    icon: "parent",
                    bg: "bg-amber-50/80 dark:bg-amber-950/30 border-amber-100/80 dark:border-amber-900/40 text-amber-600 dark:text-amber-400",
                    badgeBg: "bg-amber-100/70 dark:bg-amber-900/50 text-amber-600 dark:text-amber-300",
                    iconBg: "bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300",
                  },
                  {
                    name: "Admins",
                    count: data?.users.admins ?? 0,
                    icon: "admin",
                    bg: "bg-purple-50/80 dark:bg-purple-950/30 border-purple-100/80 dark:border-purple-900/40 text-purple-600 dark:text-purple-400",
                    badgeBg: "bg-purple-100/70 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300",
                    iconBg: "bg-purple-100 dark:bg-purple-900/60 text-purple-600 dark:text-purple-300",
                  },
                ].map((role) => {
                  const pct = totalUsers > 0 ? Math.round((role.count / totalUsers) * 100) : 0;
                  return (
                    <div
                      key={role.name}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xl border ${role.bg} transition-all`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`size-7 rounded-xl flex items-center justify-center shrink-0 ${role.iconBg}`}>
                          {role.icon === "student" && (
                            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                              <path d="M6 12v5c3 3 9 3 12 0v-5" />
                            </svg>
                          )}
                          {role.icon === "teacher" && (
                            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M2 3h20v14H2z" />
                              <path d="m8 21 4-4 4 4" />
                            </svg>
                          )}
                          {role.icon === "parent" && (
                            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                              <circle cx="9" cy="7" r="4" />
                              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                          )}
                          {role.icon === "admin" && (
                            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                              <path d="m9 12 2 2 4-4" />
                            </svg>
                          )}
                        </div>
                        <span className="font-semibold text-xs text-foreground whitespace-nowrap">
                          {role.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                        <span className="font-bold text-sm text-foreground">
                          {role.count.toLocaleString()}
                        </span>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full min-w-[36px] text-center ${role.badgeBg}`}>
                          {pct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom Summary Bar */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-xl bg-brand/10 flex items-center justify-center text-brand dark:text-blue-400">
                <TrendingUp className="size-4" />
              </div>
              <p className="text-xs text-foreground">
                Total <span className="font-bold text-brand dark:text-blue-400 tabular-nums">{totalUsers.toLocaleString()}</span> users across all schools
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate("users")}
              className="h-8 px-3.5 rounded-full border-brand/25 bg-brand/10 hover:bg-brand/15 text-brand dark:text-blue-300 text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
            >
              <BarChart2 className="size-3.5" />
              View Details
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 3. Quick Actions */}
      <Card className="md:col-span-1 xl:col-span-3 border border-slate-200/90 dark:border-zinc-800 bg-card rounded-2xl shadow-2xs p-4 sm:p-5 h-full flex flex-col gap-3">
        <CardHeader className="p-0">
          <CardTitle className="text-[15px] font-bold flex items-center gap-2 text-foreground">
            <Zap className="size-4 text-brand dark:text-blue-400 shrink-0" /> Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex flex-col flex-1 justify-center gap-2">
          <ActionButton
            icon={<Plus className="size-4" />}
            label="Add New School"
            sub="Register a new tenant"
            iconClass="bg-brand/10 text-brand dark:text-blue-400"
            onClick={() => onNavigate("tenants")}
          />
          <ActionButton
            icon={<IndianRupee className="size-4" />}
            label="View Billing"
            sub="Revenue & invoices"
            iconClass="bg-brand/10 text-brand dark:text-blue-400"
            onClick={() => onNavigate("billing")}
          />
          <ActionButton
            icon={<FileDown className="size-4" />}
            label="Export Report"
            sub="Download analytics"
            iconClass="bg-brand/10 text-brand dark:text-blue-400"
            onClick={() => onNavigate("platform-analytics")}
          />
          <ActionButton
            icon={<UserCog className="size-4" />}
            label="Manage Users"
            sub="Platform staff"
            iconClass="bg-brand/10 text-brand dark:text-blue-400"
            onClick={() => onNavigate("users")}
          />
          <ActionButton
            icon={<ClipboardList className="size-4" />}
            label="Audit Logs"
            sub="Security & activity"
            iconClass="bg-brand/10 text-brand dark:text-blue-400"
            onClick={() => onNavigate("audit-logs")}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function ActionButton({
  icon,
  label,
  sub,
  iconClass,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  sub: string;
  iconClass: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full group flex items-center justify-between p-2.5 rounded-xl border border-black/[0.06] dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-all text-left cursor-pointer"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`size-9 rounded-xl flex items-center justify-center shrink-0 ${iconClass}`}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-xs text-foreground leading-tight">
            {label}
          </p>
          <p className="text-[11px] text-muted-foreground truncate mt-0.5">
            {sub}
          </p>
        </div>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground/70 group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
    </button>
  );
}
