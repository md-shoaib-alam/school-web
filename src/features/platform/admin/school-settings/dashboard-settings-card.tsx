"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { setOpenUIDashboardMode, useOpenUIDashboardMode } from "@/hooks/use-preference";
import { StatusToggle } from "./status-toggle";

export function DashboardSettingsCard() {
  const mode = useOpenUIDashboardMode();
  const isOpenUI = mode === "openui";

  const handleToggle = (checked: boolean) => {
    setOpenUIDashboardMode(checked);
    toast.success(
      checked ? "Switched to OpenUI AI Dashboard" : "Switched to Default Dashboard",
    );
  };

  return (
    <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs py-0 gap-0">
      <CardHeader className="p-4 sm:p-5 pb-3 space-y-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-teal-500/10 text-teal-600 dark:bg-teal-500/20 dark:text-teal-300">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <CardTitle className="text-sm sm:text-base font-semibold truncate">
            Admin Dashboard Mode
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 pt-0">
        <div className="flex items-center justify-between gap-4 px-4 py-3.5 bg-slate-50/80 dark:bg-white/[0.03] rounded-xl border border-slate-200/70 dark:border-white/[0.07] hover:border-slate-300/80 dark:hover:border-white/15 transition-colors">
          <div className="space-y-1 min-w-0">
            <h4 className="text-[13px] font-semibold text-foreground leading-tight">
              Use OpenUI AI Dashboard
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Show the live AI dashboard builder on the admin home screen. Turn off to use your default dashboard.
            </p>
          </div>
          <StatusToggle enabled={isOpenUI} onToggle={handleToggle} />
        </div>
      </CardContent>
    </Card>
  );
}
