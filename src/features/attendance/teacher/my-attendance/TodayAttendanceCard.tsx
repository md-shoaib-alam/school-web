'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import {
  Clock,
  CheckCircle2,
  Check,
  Loader2,
  QrCode,
  LogIn,
  LogOut,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AttendanceRecordItem, AttendanceMetrics } from './types';

interface TodayAttendanceCardProps {
  todayRecord: AttendanceRecordItem | null;
  isCheckingIn: boolean;
  onCheckInToggle: () => void;
  onOpenQRScan?: () => void;
  metrics: AttendanceMetrics;
}

export function TodayAttendanceCard({
  todayRecord,
  isCheckingIn,
  onCheckInToggle,
  onOpenQRScan,
  metrics,
}: TodayAttendanceCardProps) {
  const [showCheckOutConfirm, setShowCheckOutConfirm] = useState(false);
  const isTodayPresent = todayRecord?.status === 'present';
  const hasCheckedIn = Boolean(todayRecord?.checkIn);
  const hasCheckedOut = Boolean(todayRecord?.checkOut);

  // Current Indian Standard Time (IST) for display in confirmation
  const currentIstTime = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());

  const handleConfirmCheckOut = () => {
    setShowCheckOutConfirm(false);
    onCheckInToggle();
  };

  return (
    <>
      <Card className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5 shadow-2xs">
        <div className="flex items-center justify-between gap-2 pb-0.5">
          <h3 className="text-sm sm:text-base font-bold text-foreground">
            Today&apos;s Attendance
          </h3>
          <Badge
            className={cn(
              'font-semibold px-2.5 py-0.5 text-[11px] rounded-full border shrink-0',
              isTodayPresent
                ? 'bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] border-[#0D9488]/20'
                : 'bg-slate-100 dark:bg-zinc-800 text-muted-foreground border-slate-200 dark:border-zinc-700'
            )}
          >
            {isTodayPresent ? '● Present Today' : '● Not Marked'}
          </Badge>
        </div>

        {/* Status Highlight */}
        <div
          className={cn(
            'flex items-center gap-3 p-3 rounded-xl border',
            isTodayPresent
              ? 'bg-[#E6F4F1]/60 dark:bg-[#0D9488]/10 border-[#0D9488]/20'
              : 'bg-slate-50/80 dark:bg-zinc-800/50 border-slate-200/70 dark:border-zinc-800'
          )}
        >
          <div
            className={cn(
              'size-9 rounded-full text-white flex items-center justify-center shrink-0 shadow-2xs',
              isTodayPresent ? 'bg-[#0D9488]' : 'bg-slate-400 dark:bg-zinc-700'
            )}
          >
            {isTodayPresent ? <Check className="size-4 stroke-[2.5]" /> : <Clock className="size-4" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <h4 className="text-sm font-bold text-foreground capitalize">
                {isTodayPresent ? 'Present Today' : 'Not Marked'}
              </h4>
              <span className="text-[11px] font-medium text-muted-foreground shrink-0">
                {hasCheckedOut ? 'Shift Completed' : hasCheckedIn ? 'In Progress' : 'Pending'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 leading-normal">
              {hasCheckedIn ? 'Attendance active for today' : 'Check-in required for today'}
            </p>
          </div>
        </div>

        {/* Dedicated In Time & Out Time Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* In Time Tile */}
          <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50/80 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800 space-y-1 overflow-hidden">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] sm:text-xs font-medium text-muted-foreground flex items-center gap-1 shrink-0">
                <LogIn className="size-3 sm:size-3.5 text-[#0D9488] dark:text-[#2DD4BF] shrink-0" />
                In Time
              </span>
              <span
                className={cn(
                  'text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 leading-tight',
                  todayRecord?.checkIn
                    ? 'bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF]'
                    : 'bg-slate-200/70 dark:bg-zinc-700/60 text-muted-foreground'
                )}
              >
                {todayRecord?.checkIn ? 'Recorded' : 'Pending'}
              </span>
            </div>
            <p className="text-base sm:text-lg font-bold text-foreground tracking-tight tabular-nums">
              {todayRecord?.checkIn || '--:--'}
            </p>
          </div>

          {/* Out Time Tile */}
          <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50/80 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800 space-y-1 overflow-hidden">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] sm:text-xs font-medium text-muted-foreground flex items-center gap-1 shrink-0">
                <LogOut className="size-3 sm:size-3.5 text-rose-500 dark:text-rose-400 shrink-0" />
                Out Time
              </span>
              <span
                className={cn(
                  'text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 leading-tight',
                  todayRecord?.checkOut
                    ? 'bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF]'
                    : todayRecord?.checkIn
                    ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                    : 'bg-slate-200/70 dark:bg-zinc-700/60 text-muted-foreground'
                )}
              >
                {todayRecord?.checkOut ? (
                  'Completed'
                ) : todayRecord?.checkIn ? (
                  <>
                    <span className="hidden min-[380px]:inline">In Progress</span>
                    <span className="min-[380px]:hidden">Active</span>
                  </>
                ) : (
                  'Pending'
                )}
              </span>
            </div>
            <p className="text-base sm:text-lg font-bold text-foreground tracking-tight tabular-nums">
              {todayRecord?.checkOut || '--:--'}
            </p>
          </div>
        </div>

        {/* Action Buttons Section */}
        <div className="space-y-2.5 pt-0.5">
          {hasCheckedOut ? (
            /* 1. Fully Completed: In and Out done */
            <Button
              disabled
              className="w-full h-10 rounded-full text-xs sm:text-sm font-semibold bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] border border-[#0D9488]/20 gap-1.5 cursor-not-allowed shadow-none"
            >
              <CheckCircle2 className="size-4 text-[#0D9488] dark:text-[#2DD4BF]" />
              <span>Attendance Completed Today</span>
            </Button>
          ) : hasCheckedIn ? (
            /* 2. Checked In: Allow Check-Out (with confirmation modal). QR is check-in only */
            <div className="space-y-2">
              <Button
                type="button"
                onClick={() => setShowCheckOutConfirm(true)}
                disabled={isCheckingIn}
                className="w-full h-10 rounded-full text-xs sm:text-sm font-semibold bg-rose-600/90 hover:bg-rose-600 dark:bg-rose-600/80 dark:hover:bg-rose-600 text-white shadow-2xs transition-all gap-1.5 cursor-pointer active:scale-95"
              >
                {isCheckingIn ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Checking out...</span>
                  </>
                ) : (
                  <>
                    <LogOut className="size-4" />
                    <span>Check Out</span>
                  </>
                )}
              </Button>
            </div>
          ) : (
            /* 3. Not Checked In: Remote manual check-in disabled! Must scan school QR code / enter code */
            <div className="space-y-2.5">
              <Button
                type="button"
                onClick={onOpenQRScan}
                className="w-full h-10 rounded-full text-xs sm:text-sm font-semibold bg-brand hover:bg-brand/90 text-brand-foreground shadow-2xs transition-all gap-2 cursor-pointer active:scale-95"
              >
                <QrCode className="size-4" />
                <span>Scan School QR to Check In</span>
              </Button>

              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/40 text-amber-700 dark:text-amber-400 text-[11px] leading-normal">
                <ShieldCheck className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>Remote check-in disabled. Scan live QR code or enter kiosk code on campus.</span>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Check Out Confirmation Dialog */}
      <AlertDialog open={showCheckOutConfirm} onOpenChange={setShowCheckOutConfirm}>
        <AlertDialogContent className="sm:max-w-sm rounded-2xl p-5 sm:p-6 border gap-0 flex flex-col">
          <AlertDialogHeader className="p-0 px-0 py-0 items-center text-center space-y-2">
            <div className="size-12 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/25 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-xs">
              <AlertTriangle className="size-6" />
            </div>
            <AlertDialogTitle className="text-base sm:text-lg font-bold text-foreground tracking-tight">
              Confirm Daily Check-Out?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">
              Are you sure you want to check out now? Once checked out, your working hours for today will be finalized.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Time Summary Card */}
          <div className="w-full rounded-xl bg-muted/50 dark:bg-muted/40 border border-border/70 p-3 sm:p-3.5 space-y-2 text-xs my-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                <span className="size-1.5 rounded-full bg-emerald-500/80 shrink-0" />
                Check-in recorded:
              </span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 font-mono text-xs sm:text-sm">
                {todayRecord?.checkIn || '--'}
              </span>
            </div>
            <div className="h-px bg-border/50 w-full" />
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                <span className="size-1.5 rounded-full bg-rose-500/80 shrink-0" />
                Check-out time (IST):
              </span>
              <span className="font-semibold text-rose-600/90 dark:text-rose-300 font-mono text-xs sm:text-sm">
                {currentIstTime}
              </span>
            </div>
          </div>

          <AlertDialogFooter className="p-0 px-0 py-0 bg-transparent rounded-none grid grid-cols-2 gap-2.5 w-full mt-0">
            <AlertDialogCancel className="w-full h-10 rounded-xl text-xs sm:text-sm font-semibold border-border hover:bg-muted cursor-pointer transition-colors m-0">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmCheckOut}
              className="w-full h-10 rounded-xl text-xs sm:text-sm font-semibold bg-rose-600/90 hover:bg-rose-600 dark:bg-rose-600/80 dark:hover:bg-rose-600 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              Yes, Check Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
