"use client";

import { UserCheck } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { parseISO } from "date-fns";

interface AttendanceHeaderProps {
  activeTab: string;
  selectedDate: string;
  onDateChange: (dateStr: string) => void;
  onOpenQR?: () => void;
}

export function AttendanceHeader({
  activeTab,
  selectedDate,
  onDateChange,
  onOpenQR,
}: AttendanceHeaderProps) {
  const isTeacher = activeTab === "teacher";

  return (
    <div className="-mt-1 sm:-mt-2 lg:-mt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div className="flex items-center justify-between gap-1.5 w-full sm:w-auto min-w-0">
        <div className="inline-flex h-9 items-center gap-1.5 sm:gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 sm:px-3.5 shadow-2xs min-w-0">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
            <UserCheck className="size-3.5" />
          </span>
          <h2 className="text-[12px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
            {isTeacher ? "Teacher Attendance" : "Staff Attendance"}
          </h2>
        </div>

        <div className="sm:hidden shrink-0">
          <DatePicker
            date={selectedDate ? parseISO(selectedDate) : undefined}
            onChange={(d) => {
              if (d) {
                const yyyy = d.getFullYear();
                const mm = String(d.getMonth() + 1).padStart(2, "0");
                const dd = String(d.getDate()).padStart(2, "0");
                onDateChange(`${yyyy}-${mm}-${dd}`);
              }
            }}
            disabled={(date) => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              return date > today;
            }}
            align="end"
            className="h-9 w-auto rounded-full border-slate-200/90 dark:border-zinc-800 dark:[color-scheme:dark] bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800/80 px-2.5 text-[11px] font-medium shadow-2xs"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto sm:ml-auto">
        {onOpenQR && (
          <button
            type="button"
            onClick={onOpenQR}
            className="w-full sm:w-auto h-9 rounded-full border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/80 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 text-xs font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 shadow-2xs transition-all cursor-pointer active:scale-95"
          >
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="whitespace-nowrap">Live QR Attendance</span>
          </button>
        )}

        <div className="hidden sm:block shrink-0">
          <DatePicker
            date={selectedDate ? parseISO(selectedDate) : undefined}
            onChange={(d) => {
              if (d) {
                const yyyy = d.getFullYear();
                const mm = String(d.getMonth() + 1).padStart(2, "0");
                const dd = String(d.getDate()).padStart(2, "0");
                onDateChange(`${yyyy}-${mm}-${dd}`);
              }
            }}
            disabled={(date) => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              return date > today;
            }}
            align="end"
            className="h-9 w-[155px] rounded-full border-slate-200/90 dark:border-zinc-800 dark:[color-scheme:dark] bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800/80 text-xs font-medium shadow-2xs"
          />
        </div>
      </div>
    </div>
  );
}
