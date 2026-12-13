'use client';

import React from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AttendanceStatus, StaffAttendanceItem } from './types';

interface StaffAttendanceRowProps {
  staff: StaffAttendanceItem;
  index: number;
  currentStatus: AttendanceStatus;
  isModified: boolean;
  onStatusChange: (userId: string, status: AttendanceStatus) => void;
}

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

export function StaffAttendanceRow({
  staff,
  index,
  currentStatus,
  isModified,
  onStatusChange,
}: StaffAttendanceRowProps) {
  const isPresent = currentStatus === 'present';
  const isAbsent = currentStatus === 'absent';

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-start sm:items-center gap-3 px-3.5 py-2.5 rounded-xl border transition-colors",
        "bg-white dark:bg-zinc-950 border-slate-200/80 dark:border-zinc-800/80 hover:bg-slate-50/70 dark:hover:bg-zinc-900/40",
        isModified && "border-amber-300/80 dark:border-amber-700/60"
      )}
    >
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <span className="text-[11px] text-slate-400 dark:text-zinc-500 font-mono w-5 text-center tabular-nums">
          {index + 1}
        </span>
        <Avatar className="size-8 shrink-0">
          <AvatarFallback
            className={cn(
              "text-[11px] font-bold transition-colors",
              isPresent
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                : isAbsent
                  ? "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300"
                  : "bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300"
            )}
          >
            {getInitials(staff.staffName)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-[13.5px] font-semibold text-slate-900 dark:text-zinc-100 truncate capitalize">
              {staff.staffName}
            </p>
            {isModified && (
              <span
                title="Unsaved change"
                className="size-1.5 rounded-full bg-amber-500 shrink-0"
              />
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 capitalize">
            {staff.role}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto sm:ml-auto">
        {(['present', 'absent'] as AttendanceStatus[]).map((status) => {
          const isSelected = currentStatus === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => onStatusChange(staff.id, status)}
              className={cn(
                "flex flex-1 sm:flex-none items-center justify-center gap-1.5 h-8 px-4 rounded-full text-xs font-semibold transition-all border cursor-pointer active:scale-95",
                isSelected && status === 'present' && "bg-[#0D9488] border-[#0D9488] text-white shadow-2xs",
                isSelected && status === 'absent' && "bg-rose-600 border-rose-600 text-white shadow-2xs",
                !isSelected && "bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800"
              )}
            >
              {status === 'present' ? (
                <Check className={cn("size-3.5", isSelected ? "text-white" : "text-emerald-600 dark:text-emerald-400")} />
              ) : (
                <X className={cn("size-3.5", isSelected ? "text-white" : "text-rose-500 dark:text-rose-400")} />
              )}
              <span>{status === 'present' ? 'Present' : 'Absent'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
