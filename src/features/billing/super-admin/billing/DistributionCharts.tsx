import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useEffect } from "react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart3, PieChart as PieChartIcon, Activity } from "lucide-react";
import { planRevenueConfig } from "./types";

interface DistributionChartsProps {
  loading: boolean;
  planChartData: any[];
  methodChartData: any[];
  statusChartData: any[];
}

function DonutTooltip({
  active,
  payload,
  valueFormatter,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; payload?: { fill?: string } }>;
  valueFormatter: (value: number) => string;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const color = item.payload?.fill || "#0A61EE";
  return (
    <div className="rounded-xl border border-slate-200/90 dark:border-zinc-700 bg-popover px-3 py-2 shadow-lg text-xs">
      <div className="flex items-center gap-2 whitespace-nowrap">
        <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
        <span className="font-medium text-muted-foreground">{item.name}</span>
        <span className="font-semibold text-foreground tabular-nums">
          {valueFormatter(Number(item.value ?? 0))}
        </span>
      </div>
    </div>
  );
}

export function DistributionCharts({
  loading,
  planChartData,
  methodChartData,
  statusChartData,
}: DistributionChartsProps) {
  const [recharts, setRecharts] = useState<typeof import("recharts") | null>(null);

  useEffect(() => {
    import("recharts").then(setRecharts);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
      {/* Revenue by Plan */}
      <Card className="border border-slate-200/90 dark:border-zinc-800 rounded-2xl bg-card shadow-2xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-2">
            <BarChart3 className="size-4 text-brand dark:text-blue-400" /> Revenue by Plan
          </CardTitle>
          <CardDescription className="text-xs">
            Active revenue and subscription count per plan
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading || !recharts ? (
            <Skeleton className="h-[240px] w-full rounded-xl" />
          ) : (
            <ChartContainer
              config={planRevenueConfig}
              className="h-[240px] w-full"
            >
              {(() => {
                const { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid } = recharts;
                return (
                  <BarChart
                    data={planChartData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                    <XAxis
                      type="number"
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                      tick={{ fill: "var(--muted-foreground)" }}
                      tickFormatter={(v) =>
                        `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
                      }
                    />
                    <YAxis
                      type="category"
                      dataKey="plan"
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                      width={70}
                      tick={{ fill: "var(--foreground)" }}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value, _name, item) => {
                            const d = item.payload as any;
                            return [
                              `₹${d.revenue.toLocaleString()} (${d.count} subs)`,
                              d.plan,
                            ];
                          }}
                        />
                      }
                    />
                    <Bar
                      dataKey="revenue"
                      radius={[0, 8, 8, 0]}
                      maxBarSize={26}
                    >
                      {planChartData.map((entry, i) => {
                        const palette = ["#0A61EE", "#3B82F6", "#60A5FA", "#93C5FD"];
                        return (
                          <Cell
                            key={entry.plan}
                            fill={palette[i % palette.length]}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                );
              })()}
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Payment Method Distribution */}
      <Card className="border border-slate-200/90 dark:border-zinc-800 rounded-2xl bg-card shadow-2xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-2">
            <PieChartIcon className="size-4 text-brand dark:text-blue-400" /> Payment Methods
          </CardTitle>
          <CardDescription className="text-xs">
            Preferred methods by revenue volume
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading || !recharts ? (
            <Skeleton className="h-[220px] w-full rounded-xl" />
          ) : (
            <>
              <div className="h-[200px] min-h-[200px] w-full">
                {(() => {
                  const { ResponsiveContainer, PieChart, Pie, Cell, Tooltip: RTooltip } = recharts;
                  return (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                      <PieChart>
                        <Pie
                          data={methodChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={82}
                          paddingAngle={4}
                          dataKey="revenue"
                          nameKey="method"
                          stroke="none"
                        >
                          {methodChartData.map((entry, index) => (
                            <Cell key={index} fill={entry.fill} />
                          ))}
                        </Pie>
                        <RTooltip
                          content={
                            <DonutTooltip
                              valueFormatter={(value) => `₹${value.toLocaleString()}`}
                            />
                          }
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  );
                })()}
              </div>
              {methodChartData.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs">
                  {methodChartData.map((entry) => (
                    <span key={entry.method} className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: entry.fill }} />
                      <span className="font-medium text-foreground">{entry.method}</span>
                      <span className="tabular-nums">₹{Number(entry.revenue || 0).toLocaleString()}</span>
                    </span>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Subscription Status Distribution */}
      <Card className="border border-slate-200/90 dark:border-zinc-800 rounded-2xl bg-card shadow-2xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-2">
            <Activity className="size-4 text-brand dark:text-blue-400" /> Status Distribution
          </CardTitle>
          <CardDescription className="text-xs">
            Lifecycle of all subscription records
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading || !recharts ? (
            <Skeleton className="h-[220px] w-full rounded-xl" />
          ) : (
            <>
              <div className="h-[200px] min-h-[200px] w-full">
                {(() => {
                  const { ResponsiveContainer, PieChart, Pie, Cell, Tooltip: RTooltip } = recharts;
                  return (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                      <PieChart>
                        <Pie
                          data={statusChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={82}
                          paddingAngle={4}
                          dataKey="count"
                          nameKey="status"
                          stroke="none"
                        >
                          {statusChartData.map((entry) => (
                            <Cell key={entry.status} fill={entry.fill} />
                          ))}
                        </Pie>
                        <RTooltip
                          content={
                            <DonutTooltip
                              valueFormatter={(value) => `${value} subscriptions`}
                            />
                          }
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  );
                })()}
              </div>
              {statusChartData.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs">
                  {statusChartData.map((entry) => (
                    <span key={entry.status} className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: entry.fill }} />
                      <span className="font-medium text-foreground">{entry.status}</span>
                      <span className="tabular-nums">{entry.count}</span>
                    </span>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
