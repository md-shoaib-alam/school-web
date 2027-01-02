"use client";

import { useId, useState } from "react";
import { Activity, IndianRupee } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ChartContainer } from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { MonthlyTrendSkeleton } from "./MonthlyTrendSkeleton";

type TrendProps = {
  isLoading: boolean;
  recharts: typeof import("recharts") | null;
} & (
  | { kind: "fees"; data: { month: string; amount: number }[] }
  | { kind: "attendance"; data: { month: string; rate: number; records?: number }[] }
);

const rupees = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat("en-IN", { notation: "compact", maximumSignificantDigits: 3 });

function feeTicks(peak: number) {
  const target = Math.max(0.01, peak / 4);
  const unit = 10 ** Math.floor(Math.log10(target));
  const step = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(n => n * unit >= target) ?? 10;
  return Array.from({ length: 5 }, (_, i) => i * step * unit);
}

export function MonthlyTrend({ kind, data, isLoading, recharts }: TrendProps) {
  const [range, setRange] = useState(6);
  const gradient = useId().replace(/:/g, "");
  const fees = kind === "fees";
  const title = fees ? "Fee collections" : "Attendance rate";
  const Icon = fees ? IndianRupee : Activity;
  const rows = data.slice(-range).map(row => {
    if ("amount" in row) {
      const amount = Number(row.amount ?? 0);
      return { month: row.month, value: amount, hasRecords: amount > 0 };
    }
    const hasRecords = row.records !== 0;
    return { month: row.month, value: hasRecords ? Number(row.rate ?? 0) : 0, hasRecords };
  });
  const recorded = rows.filter(row => row.hasRecords);
  const sum = recorded.reduce((total, row) => total + row.value, 0);
  const peak = rows.reduce<typeof rows[number] | undefined>(
    (best, row) => !best || row.value >= best.value ? row : best, undefined,
  );
  const latest = rows.at(-1);
  const format = (value: number | null | undefined) =>
    value == null ? "—" : fees ? `₹${rupees.format(value)}` : `${Number(value.toFixed(1))}%`;
  const ticks = fees ? feeTicks(peak?.value || 1) : [0, 25, 50, 75, 100];
  const hasAnyRows = rows.length > 0;
  const headlineValue = fees ? sum : recorded.length > 0 ? sum / recorded.length : 0;
  const summary = fees
    ? "Total collected"
    : recorded.length === 0
      ? "No records yet"
      : recorded.length === rows.length
        ? "Monthly average"
        : `Average of ${recorded.length} recorded ${recorded.length === 1 ? "month" : "months"}`;
  const color = fees ? "text-emerald-600 dark:text-emerald-400" : "text-blue-600 dark:text-blue-400";

  function chart(lib: NonNullable<TrendProps["recharts"]>) {
    const { BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } = lib;
    const Plot = fees ? BarChart : AreaChart;
    return (
      <ChartContainer config={{}} className="aspect-auto h-48 sm:h-56 w-full">
        <Plot data={rows} margin={{ top: 10, right: fees ? 2 : 14, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity={fees ? 1 : 0.28} />
              <stop offset="100%" stopColor="currentColor" stopOpacity={fees ? 0.55 : 0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} interval={0} tickMargin={10} />
          <YAxis domain={[0, ticks[4]]} ticks={ticks} width={fees ? 53 : 42} tickMargin={8}
            tickLine={false} axisLine={false} fontSize={11}
            tickFormatter={v => fees ? `₹${compact.format(v)}` : `${v}%`} />
          <Tooltip
            filterNull={false}
            cursor={fees ? { fill: "currentColor", opacity: 0.07 } : { stroke: "currentColor", strokeDasharray: "4 4" }}
            content={({ active, label }) => {
              const row = rows.find(item => item.month === label);
              if (!active || !row) return null;
              return (
                <div className="rounded-xl border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
                  <div className="text-muted-foreground">{row.month}</div>
                  <strong className="tabular-nums">
                    {format(row.value)}
                    {!row.hasRecords && !fees ? " · No records" : ""}
                  </strong>
                </div>
              );
            }}
          />
          {fees ? (
            <Bar dataKey="value" name={title} fill={`url(#${gradient})`} radius={[7, 7, 0, 0]}
              maxBarSize={48} isAnimationActive={false} />
          ) : (
            <Area dataKey="value" name={title} type="monotone" stroke="currentColor" strokeWidth={2.5}
              fill={`url(#${gradient})`} fillOpacity={1} isAnimationActive={false}
              dot={{ r: 4, strokeWidth: 2, fill: "var(--card)" }}
              activeDot={{ r: 5, fill: "currentColor", stroke: "var(--card)" }} />
          )}
        </Plot>
      </ChartContainer>
    );
  }

  return (
    <Card className="min-w-0 gap-4 p-4 shadow-2xs sm:p-6 lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold sm:text-base">
          <span className={cn("grid size-8 place-items-center rounded-xl", color,
            fees ? "bg-emerald-500/10" : "bg-blue-500/10")}>
            <Icon className="size-4" />
          </span>
          {title}
        </h3>
        <div role="group" aria-label={`${title} period`} className="relative grid grid-cols-2 rounded-full bg-muted p-0.5 border border-border/60">
          <span
            aria-hidden="true"
            style={{ transform: range === 6 ? "translateX(100%)" : "translateX(0%)" }}
            className="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-background shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform dark:bg-card"
          />
          {[3, 6].map(months => (
            <button key={months} type="button" aria-label={`Last ${months} months`} aria-pressed={range === months}
              onClick={() => setRange(months)}
              className="relative z-10 h-7 rounded-full px-3 text-xs font-semibold text-muted-foreground transition-colors duration-200 cursor-pointer hover:text-foreground aria-pressed:text-foreground">
              {months}M
            </button>
          ))}
        </div>
      </div>
      {isLoading || !recharts ? <MonthlyTrendSkeleton /> : !hasAnyRows ? (
        <div className="grid min-h-52 flex-1 place-items-center text-center text-sm text-muted-foreground">
          {fees ? "No fees collected" : "No attendance recorded"} in the last {range} months.
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <strong className="break-all text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {format(headlineValue)}
            </strong>
            <span className="text-xs text-muted-foreground">
              {summary} · {rows[0].month}–{latest?.month}
            </span>
          </div>
          <div className={cn("my-auto motion-safe:animate-in motion-safe:fade-in duration-300", color)}>
            {chart(recharts)}
            <ul className="sr-only">
              {rows.map(row => <li key={row.month}>{row.month} {format(row.value)}</li>)}
            </ul>
          </div>
          <dl className="grid grid-cols-2 divide-x border-t pt-3 text-xs text-muted-foreground">
            <div className="pr-2">
              <dt>Current month · {latest?.month}</dt>
              <dd className="mt-1 break-words text-sm font-semibold tabular-nums text-foreground sm:text-base">
                {format(latest?.value ?? 0)}
              </dd>
            </div>
            <div className="pl-4 sm:pl-6">
              <dt>Peak month · {peak?.month ?? "—"}</dt>
              <dd className={cn("mt-1 break-words text-sm font-semibold tabular-nums sm:text-base", color)}>
                {format(peak?.value ?? 0)}
              </dd>
            </div>
          </dl>
        </>
      )}
    </Card>
  );
}
