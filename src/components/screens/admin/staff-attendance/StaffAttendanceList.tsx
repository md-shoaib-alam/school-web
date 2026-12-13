'use client';

import React from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, UserCheck, UserX, Users, X } from 'lucide-react';
import { StaffAttendanceRow } from './StaffAttendanceRow';
import { AttendanceStatus, StaffAttendanceItem } from './types';

interface StaffAttendanceListProps {
  activeTab: string;
  recordsCount: number;
  filtered: StaffAttendanceItem[];
  pendingChanges: Record<string, AttendanceStatus>;
  queryLoading: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onMarkAll: (status: AttendanceStatus) => void;
  onStatusChange: (userId: string, status: AttendanceStatus) => void;
}

export function StaffAttendanceList({
  activeTab,
  recordsCount,
  filtered,
  pendingChanges,
  queryLoading,
  searchQuery,
  onSearchChange,
  onMarkAll,
  onStatusChange,
}: StaffAttendanceListProps) {
  const isTeacher = activeTab === 'teacher';

  return (
    <div className="mt-4">
      <Card className="rounded-2xl shadow-2xs border border-slate-200/80 dark:border-zinc-800 overflow-hidden">
        <CardHeader className="py-3 px-4 sticky top-0 bg-card/95 backdrop-blur-md z-10 border-b border-slate-200/80 dark:border-zinc-800">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 flex items-center justify-center text-[#0D9488] dark:text-teal-300">
                <Users className="size-4" />
              </div>
              <h3 className="text-[15px] font-bold text-foreground leading-none">
                {isTeacher ? 'Teachers List' : 'Staff List'}
              </h3>
              <Badge
                variant="secondary"
                className="text-[11px] h-6 px-2.5 bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 rounded-full font-semibold"
              >
                {recordsCount} total
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="h-8.5 px-3.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 text-xs font-medium inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer active:scale-95"
                onClick={() => onMarkAll('present')}
              >
                <span className="size-1.5 rounded-full bg-emerald-500 inline-block" />
                <UserCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>All Present</span>
              </button>
              <button
                type="button"
                className="h-8.5 px-3.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 text-xs font-medium inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer active:scale-95"
                onClick={() => onMarkAll('absent')}
              >
                <span className="size-1.5 rounded-full bg-rose-500 inline-block" />
                <UserX className="size-3.5 text-rose-600 dark:text-rose-400" />
                <span>All Absent</span>
              </button>

              <div className="relative flex-1 sm:w-60 sm:flex-none">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 pointer-events-none" />
                <Input
                  placeholder={`Search ${isTeacher ? 'teachers' : 'staff'}...`}
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pl-9 pr-8 h-8.5 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs shadow-2xs focus-visible:ring-[#0d9488]"
                />
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => onSearchChange('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex size-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 pt-3">

          <div className="space-y-2">
            {queryLoading ? (
              Array(5)
                .fill(0)
                .map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)
            ) : filtered.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-muted-foreground text-sm italic">
                  No records found for {isTeacher ? 'teachers' : 'staff'}.
                </p>
              </div>
            ) : (
              filtered.map((staff, index) => {
                const mod = !!pendingChanges[staff.id];
                const cur = (pendingChanges[staff.id] || staff.status) as AttendanceStatus;
                return (
                  <StaffAttendanceRow
                    key={staff.id}
                    staff={staff}
                    index={index}
                    currentStatus={cur}
                    isModified={mod}
                    onStatusChange={onStatusChange}
                  />
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
