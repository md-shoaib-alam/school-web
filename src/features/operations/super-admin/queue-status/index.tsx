"use client";

import { QueueStatus } from "../../../dashboard/super-admin/dashboard/components/QueueStatus";
import { Cpu } from "lucide-react";

export function SuperAdminQueueStatus() {
  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
            <Cpu className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            Queue Status
          </h1>
        </div>
      </div>

      <QueueStatus />
    </div>
  );
}
