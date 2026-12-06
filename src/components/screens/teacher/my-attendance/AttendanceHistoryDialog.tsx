'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { CalendarRange, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AttendanceRecordItem } from './types';
import { MONTH_NAMES } from './utils';

interface AttendanceHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRealMonth: number;
  currentRealYear: number;
  currentMonthRecords: AttendanceRecordItem[];
}

export function AttendanceHistoryDialog({
  open,
  onOpenChange,
  currentRealMonth,
  currentRealYear,
  currentMonthRecords,
}: AttendanceHistoryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1.5rem)] sm:max-w-xl max-h-[85vh] p-4 sm:p-6 rounded-2xl flex flex-col gap-3">
        <DialogHeader className="text-left sm:text-left pr-8 space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 flex items-center justify-center shrink-0">
              <CalendarRange className="size-4.5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <DialogTitle className="text-base sm:text-lg font-bold text-foreground leading-tight">
                Attendance History
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                {MONTH_NAMES[currentRealMonth]} {currentRealYear} · Monthly records
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="divide-y divide-border/60 overflow-y-auto max-h-[60vh] -mx-4 px-4 sm:-mx-6 sm:px-6 mt-1">
          {currentMonthRecords.length === 0 ? (
            <p className="text-xs text-center py-8 text-muted-foreground">
              No attendance records found for {MONTH_NAMES[currentRealMonth]} {currentRealYear}.
            </p>
          ) : (
            currentMonthRecords.map((r) => {
              const [y, m, d] = r.date.split('-').map(Number);
              const dateObj = new Date(y, (m || 1) - 1, d);
              const formattedDate = dateObj.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });

              return (
                <div key={r.date} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <p className="font-semibold text-foreground text-xs sm:text-sm">{formattedDate}</p>
                    <p className="text-[11px] sm:text-xs text-muted-foreground flex items-center gap-1.5">
                      <Clock className="size-3 text-muted-foreground/70 shrink-0" />
                      <span className="truncate">
                        {r.checkIn
                          ? `${r.checkIn}${r.checkOut ? ` - ${r.checkOut}` : ''}`
                          : r.remarks || 'No check-in recorded'}
                      </span>
                    </p>
                  </div>
                  <Badge
                    className={cn(
                      'text-[10px] sm:text-xs capitalize font-semibold px-2 py-0.5 rounded-md border shrink-0',
                      r.status === 'present' && 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
                      r.status === 'absent' && 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
                      r.status === 'leave' && 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
                      r.status === 'holiday' && 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30'
                    )}
                  >
                    {r.status}
                  </Badge>
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
