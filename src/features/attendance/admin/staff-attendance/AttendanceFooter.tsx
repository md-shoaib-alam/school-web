'use client';

import React from 'react';
import { Check, Loader2 } from 'lucide-react';
import { FixedDock } from '@/components/shared/fixed-dock';
import { useAppStore } from '@/store/use-app-store';
import { cn } from '@/lib/utils';

interface AttendanceFooterProps {
  hasChanges: boolean;
  pendingCount: number;
  present?: number;
  absent?: number;
  unmarked?: number;
  activeTab: string;
  isSaving: boolean;
  onSave: () => void;
}

export function AttendanceFooter({
  hasChanges,
  pendingCount,
  present = 0,
  absent = 0,
  unmarked = 0,
  activeTab: _activeTab,
  isSaving,
  onSave,
}: AttendanceFooterProps) {
  const { sidebarOpen } = useAppStore();

  return (
    <FixedDock
      className={cn(
        "fixed bottom-2.5 sm:bottom-3 z-40 pointer-events-none px-2.5 sm:px-4 transition-[left,right] duration-300 ease-spring",
        sidebarOpen ? "left-0 right-0 lg:left-[298px] lg:right-2.5" : "left-0 right-0 lg:left-[82px] lg:right-2.5"
      )}
    >
      <div className="pointer-events-auto flex justify-center w-full">
        <div
          role="status"
          aria-live="polite"
          className="w-fit max-w-full flex flex-wrap sm:flex-nowrap items-center justify-center gap-1.5 sm:gap-2.5 rounded-2xl sm:rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md px-2 sm:px-2.5 py-1.5 shadow-lg animate-in slide-in-from-bottom-2 duration-300"
        >
          {/* Left Live Tally Pill (matching Student Attendance) */}
          <div className="inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-x-2 gap-y-0.5 sm:gap-2.5 min-w-0 px-2.5 sm:px-3 py-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] sm:text-xs font-medium text-slate-600 dark:text-zinc-300">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="size-1.5 rounded-full bg-emerald-500 inline-block shrink-0" />
              <span className="font-semibold text-slate-700 dark:text-zinc-200 whitespace-nowrap tabular-nums">
                Present {present}
              </span>
            </div>

            {absent > 0 && (
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className="size-1.5 rounded-full bg-rose-500 inline-block shrink-0" />
                <span className="whitespace-nowrap tabular-nums">Absent {absent}</span>
              </div>
            )}

            {unmarked > 0 && (
              <div className="flex items-center gap-1 sm:gap-1.5 text-slate-400 dark:text-zinc-500">
                <span className="size-1.5 rounded-full bg-slate-300 dark:bg-zinc-700 inline-block shrink-0" />
                <span className="whitespace-nowrap tabular-nums">— {unmarked}</span>
              </div>
            )}
          </div>

          {/* Right Save / All saved Pill */}
          {!hasChanges && !isSaving ? (
            <div className="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold bg-[#4ca69a] text-white select-none cursor-default shadow-xs whitespace-nowrap shrink-0">
              <Check className="size-3.5 shrink-0" />
              <span>All saved</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSave}
              disabled={isSaving || !hasChanges}
              className="inline-flex items-center gap-1 sm:gap-1.5 h-7.5 sm:h-8 px-3 sm:px-4 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground text-[11px] sm:text-xs font-semibold shadow-xs transition-all cursor-pointer active:scale-[0.97] disabled:opacity-70 whitespace-nowrap shrink-0"
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <Check className="size-3.5" />
                  <span>
                    Save {pendingCount} {pendingCount === 1 ? "change" : "changes"}
                  </span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </FixedDock>
  );
}
