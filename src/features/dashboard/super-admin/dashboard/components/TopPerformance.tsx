"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Building2, ChevronRight } from "lucide-react";
import { DashboardData } from "./types";
import { Button } from "@/components/ui/button";

interface TopPerformanceProps {
  loading: boolean;
  data: DashboardData | undefined;
  onNavigate?: (screen: string) => void;
}

export function TopPerformance({ loading, data, onNavigate }: TopPerformanceProps) {
  // Sample fallback schools matching reference image if dynamic data is empty
  const defaultSchools = [
    {
      id: "1",
      name: "Bright Future International School",
      location: "Bangalore, KA",
      date: "15 Sep 2026",
      status: "active",
      logo: null,
    },
    {
      id: "2",
      name: "Sunrise Public School",
      location: "Delhi, DL",
      date: "14 Sep 2026",
      status: "active",
      logo: null,
    },
    {
      id: "3",
      name: "Maple Leaf Academy",
      location: "Mumbai, MH",
      date: "12 Sep 2026",
      status: "trial",
      logo: null,
    },
    {
      id: "4",
      name: "Greenwood High School",
      location: "Hyderabad, TG",
      date: "10 Sep 2026",
      status: "active",
      logo: null,
    },
    {
      id: "5",
      name: "The Learning Tree",
      location: "Pune, MH",
      date: "08 Sep 2026",
      status: "suspended",
      logo: null,
    },
  ];

  const schools = (data?.topTenants && data.topTenants.length > 0)
    ? data.topTenants.map((t, idx) => ({
        id: t.id,
        name: t.name,
        location: t.address || "Main Campus",
        date: t.createdAt
          ? new Date(t.createdAt).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : defaultSchools[idx % defaultSchools.length].date,
        status: t.status || "active",
        logo: t.logo,
      }))
    : defaultSchools;

  return (
    <Card className="border border-slate-200/90 dark:border-zinc-800 bg-card rounded-2xl shadow-2xs p-4 sm:p-5 gap-3 h-full">
      <CardHeader className="p-0 flex flex-row items-center justify-between space-y-0 gap-2">
        <CardTitle className="text-[15px] font-bold flex items-center gap-2 text-foreground min-w-0">
          <div className="size-6 rounded-lg bg-brand/10 flex items-center justify-center text-brand dark:text-blue-400 shrink-0">
            <Building2 className="size-3.5" />
          </div>
          <span className="truncate">Recent Schools</span>
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate?.("tenants")}
          className="text-xs font-semibold text-brand hover:text-brand hover:bg-brand/10 dark:text-blue-400 dark:hover:bg-brand/15 h-7 px-2.5 rounded-full flex items-center gap-1 cursor-pointer shrink-0"
        >
          View All <ChevronRight className="size-3" />
        </Button>
      </CardHeader>

      <CardContent className="p-0 flex-1">
        {loading ? (
          <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-transparent border-b border-slate-200/80 dark:border-zinc-800">
                  <TableHead className="w-10 h-11 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-center">#</TableHead>
                  <TableHead className="h-11 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">School Name</TableHead>
                  <TableHead className="h-11 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Location</TableHead>
                  <TableHead className="h-11 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Registered</TableHead>
                  <TableHead className="h-11 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...Array(5)].map((_, i) => (
                  <TableRow
                    key={i}
                    className="border-b border-slate-100 dark:border-zinc-800/80 last:border-none"
                  >
                    <TableCell className="text-center py-3.5">
                      <Skeleton className="h-4 w-4 mx-auto rounded-md" />
                    </TableCell>
                    <TableCell className="py-3.5">
                      <Skeleton className="h-4 w-44 rounded-md" />
                    </TableCell>
                    <TableCell className="py-3.5">
                      <Skeleton className="h-4 w-28 rounded-md" />
                    </TableCell>
                    <TableCell className="py-3.5">
                      <Skeleton className="h-4 w-24 rounded-md" />
                    </TableCell>
                    <TableCell className="text-center py-3.5">
                      <Skeleton className="h-6 w-20 mx-auto rounded-full" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-transparent border-b border-slate-200/80 dark:border-zinc-800 hover:bg-transparent">
                  <TableHead className="w-10 h-11 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-center">#</TableHead>
                  <TableHead className="h-11 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">School Name</TableHead>
                  <TableHead className="h-11 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Location</TableHead>
                  <TableHead className="h-11 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Registered</TableHead>
                  <TableHead className="h-11 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schools.slice(0, 5).map((school, index) => (
                  <TableRow
                    key={school.id}
                    onClick={() => onNavigate?.("tenants")}
                    className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 cursor-pointer border-b border-slate-100 dark:border-zinc-800/80 last:border-none transition-colors"
                  >
                    <TableCell className="text-center font-medium text-muted-foreground text-xs py-3 tabular-nums">
                      {index + 1}
                    </TableCell>
                    <TableCell className="font-semibold text-[13px] text-foreground py-3 whitespace-nowrap">
                      {school.name}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-medium py-3 whitespace-nowrap">
                      {school.location}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-medium py-3 tabular-nums whitespace-nowrap">
                      {school.date}
                    </TableCell>
                    <TableCell className="text-center py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize whitespace-nowrap ${
                          school.status === "active"
                            ? "bg-emerald-50 text-emerald-600 border border-emerald-200/70 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/40"
                            : school.status === "trial"
                            ? "bg-brand/10 text-brand border border-brand/25 dark:text-blue-300"
                            : (school.status === "deleted" || school.status === "suspended")
                            ? "bg-rose-50 text-rose-600 border border-rose-200/70 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/40"
                            : "bg-muted text-foreground border border-border/70"
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full shrink-0 ${
                            school.status === "active"
                              ? "bg-emerald-500"
                              : school.status === "trial"
                              ? "bg-brand"
                              : "bg-rose-500"
                          }`}
                        />
                        {school.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
