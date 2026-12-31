"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { FixedDock } from "@/components/shared/fixed-dock";
import { cn } from "@/lib/utils";

export interface ExportCapsuleStatus {
  state: "preparing" | "done" | "error";
  label: string;
}

export function ExportStatusDock({
  status,
}: {
  status: ExportCapsuleStatus | null;
}) {
  if (!status) return null;

  return (
    <FixedDock className="fixed top-4 sm:top-6 left-0 right-0 z-50 pointer-events-none flex justify-center px-4">
      <div
        className={cn(
          "pointer-events-auto inline-flex items-center gap-2 sm:gap-3 rounded-full border bg-white/95 dark:bg-zinc-900/95 px-4 py-2 sm:px-6 sm:py-3 text-xs sm:text-sm font-medium shadow-xl backdrop-blur-md transition-all",
          status.state === "error"
            ? "border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300"
            : status.state === "done"
            ? "border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300"
            : "border-slate-200/90 dark:border-zinc-700 text-slate-700 dark:text-zinc-200"
        )}
      >
        {status.state === "preparing" && (
          <Loader2 className="size-3.5 sm:size-4 animate-spin text-brand dark:text-blue-400 shrink-0" />
        )}
        {status.state === "done" && (
          <CheckCircle2 className="size-3.5 sm:size-4 text-emerald-600 shrink-0" />
        )}
        {status.state === "error" && (
          <AlertCircle className="size-3.5 sm:size-4 text-rose-600 shrink-0" />
        )}
        <span>{status.label}</span>
      </div>
    </FixedDock>
  );
}
