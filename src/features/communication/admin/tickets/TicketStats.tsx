"use client";

import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, Clock, XCircle } from "lucide-react";

interface TicketStatsProps {
  stats: {
    open: number;
    in_progress: number;
    resolved: number;
    closed: number;
  };
}

export function TicketStats({ stats }: TicketStatsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <Card className="rounded-2xl py-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                Open
              </p>
              <p className="text-2xl font-bold text-foreground mt-1 tabular-nums">
                {stats.open}
              </p>
            </div>
            <div className="size-10 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 flex items-center justify-center">
              <AlertCircle className="size-4.5 text-[#0D9488] dark:text-teal-300" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="rounded-2xl py-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                In Progress
              </p>
              <p className="text-2xl font-bold text-foreground mt-1 tabular-nums">
                {stats.in_progress}
              </p>
            </div>
            <div className="size-10 rounded-full bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center">
              <Clock className="size-4.5 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="rounded-2xl py-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                Resolved
              </p>
              <p className="text-2xl font-bold text-foreground mt-1 tabular-nums">
                {stats.resolved}
              </p>
            </div>
            <div className="size-10 rounded-full bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center">
              <CheckCircle2 className="size-4.5 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="rounded-2xl py-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                Closed
              </p>
              <p className="text-2xl font-bold text-foreground mt-1 tabular-nums">
                {stats.closed}
              </p>
            </div>
            <div className="size-10 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center">
              <XCircle className="size-4.5 text-slate-500 dark:text-zinc-400" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
