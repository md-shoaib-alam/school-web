"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart3, ChevronDown } from "lucide-react";
import { DashboardData, growthChartConfig } from "./types";

interface GrowthChartsProps {
  loading: boolean;
  data: DashboardData | undefined;
}

export function GrowthCharts({ loading, data }: GrowthChartsProps) {
  const [recharts, setRecharts] = useState<typeof import("recharts") | null>(null);

  useEffect(() => {
    import("recharts").then(setRecharts);
  }, []);

  // Format monthly data for bar chart
  const chartData = data?.monthlyData || [
    { month: "Apr", newTenants: 45, newUsers: 80 },
    { month: "May", newTenants: 60, newUsers: 110 },
    { month: "Jun", newTenants: 75, newUsers: 135 },
    { month: "Jul", newTenants: 85, newUsers: 120 },
    { month: "Aug", newTenants: 110, newUsers: 155 },
    { month: "Sep", newTenants: 145, newUsers: 185 },
  ];

  return (
    <Card className="border border-slate-200/90 dark:border-zinc-800 bg-card rounded-2xl shadow-2xs p-4 sm:p-5 h-full flex flex-col gap-3">
      <CardHeader className="p-0 flex flex-row items-center justify-between space-y-0 gap-2">
        <CardTitle className="text-[15px] font-bold flex items-center gap-2 text-foreground min-w-0">
          <div className="size-6 rounded-lg bg-brand/10 flex items-center justify-center text-brand dark:text-blue-400 shrink-0">
            <BarChart3 className="size-3.5" />
          </div>
          <span className="truncate">Platform Insights</span>
        </CardTitle>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-border/80 bg-muted/40 text-foreground whitespace-nowrap shrink-0">
          Last 6 Months <ChevronDown className="size-3 text-muted-foreground" />
        </div>
      </CardHeader>

      <CardContent className="p-0 pt-1 flex-1 flex flex-col justify-between">
        {loading || !recharts ? (
          <div className="space-y-4">
            <div className="h-[210px] w-full flex items-end justify-between px-4 pb-4 pt-6 gap-3 border-b ">
              {[45, 60, 75, 55, 90, 100].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div className="flex items-end gap-1.5 w-full justify-center h-full">
                    <Skeleton
                      className="w-3 rounded-t-md"
                      style={{ height: `${Math.max(20, h * 0.6)}%` }}
                    />
                    <Skeleton
                      className="w-3 rounded-t-md"
                      style={{ height: `${h}%` }}
                    />
                  </div>
                  <Skeleton className="h-3 w-6 rounded-sm" />
                </div>
              ))}
            </div>

            {/* Skeleton Legend */}
            <div className="flex items-center justify-center gap-6 pt-1 text-xs">
              <div className="flex items-center gap-2">
                <Skeleton className="size-2.5 rounded-full" />
                <Skeleton className="h-3 w-16 rounded-md" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="size-2.5 rounded-full" />
                <Skeleton className="h-3 w-16 rounded-md" />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <ChartContainer
              config={growthChartConfig}
              className="h-[210px] w-full"
            >
              {(() => {
                const { BarChart, Bar, XAxis, YAxis, CartesianGrid } = recharts;
                return (
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    barGap={4}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.65} />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      axisLine={false}
                      fontSize={11}
                      tickMargin={8}
                      tick={{ fill: "var(--muted-foreground)" }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      fontSize={11}
                      tickMargin={8}
                      tick={{ fill: "var(--muted-foreground)" }}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          className="rounded-xl border border-border/80 shadow-xl"
                          formatter={(value, name) => {
                            return [value, name === 'newTenants' ? 'New Schools' : 'New Users'];
                          }}
                        />
                      }
                    />
                    <Bar
                      dataKey="newTenants"
                      name="newTenants"
                      fill="#60A5FA"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={18}
                    />
                    <Bar
                      dataKey="newUsers"
                      name="newUsers"
                      fill="#0A61EE"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={18}
                    />
                  </BarChart>
                );
              })()}
            </ChartContainer>

            {/* Custom Legend */}
            <div className="flex items-center justify-center gap-6 pt-1 text-xs">
              <div className="flex items-center gap-2">
                <div className="size-2.5 rounded-full bg-[#60A5FA]" />
                <span className="font-medium text-foreground">New Schools</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-2.5 rounded-full bg-[#0A61EE]" />
                <span className="font-medium text-foreground">New Users</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
