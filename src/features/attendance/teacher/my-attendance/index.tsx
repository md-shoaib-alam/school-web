'use client';

import { useUrlTab } from "@/hooks/use-url-tab";
import React from 'react';
import { Calendar as CalendarIcon, CalendarCheck, History as HistoryIcon } from 'lucide-react';
import { usePillSlider } from '@/lib/pill-slider';
import { cn } from '@/lib/utils';
import {
  useMyAttendance,
  MonthlyMetricCards,
  AttendanceCalendar,
  TodayAttendanceCard,
  AttendanceBreakdownCard,
  RecentAttendanceList,
  AttendanceHistoryDialog,
  TeacherQRScanModal,
} from './components';

type MobileView = 'today' | 'calendar' | 'history';

const MOBILE_TABS = [
  { id: 'today' as const, label: 'Today', icon: CalendarCheck },
  { id: 'calendar' as const, label: 'Calendar', icon: CalendarIcon },
  { id: 'history' as const, label: 'History', icon: HistoryIcon },
];

export function TeacherMyAttendance() {
  const {
    todayStr,
    currentRealYear,
    currentRealMonth,
    calYear,
    calMonth,
    selectedDate,
    setSelectedDate,
    currentMonthRecords,
    calendarRecords,
    currentMonthMetrics,
    todayRecord,
    recentRecords,
    isCheckingIn,
    viewAllModalOpen,
    setViewAllModalOpen,
    handlePrevMonth,
    handleNextMonth,
    handleGoToday,
    handleCheckInToggle,
    refetch,
  } = useMyAttendance();

  const [qrScanModalOpen, setQrScanModalOpen] = React.useState(false);
  const [mobileView, setMobileView] = useUrlTab("today", ["today", "calendar", "history"]);

  const tabContainerRef = React.useRef<HTMLDivElement>(null);
  const activePill = React.useRef<HTMLDivElement>(null);
  const hoverPill = React.useRef<HTMLDivElement>(null);
  const hovered = React.useRef<HTMLElement | null>(null);
  const place = usePillSlider(tabContainerRef);

  React.useLayoutEffect(() => {
    const box = tabContainerRef.current;
    if (!box || (box.offsetWidth === 0 && box.offsetHeight === 0)) return;
    const activeEl = box.querySelector<HTMLElement>("[data-tab][data-active='true']");
    place(activePill.current, activeEl);
    place(hoverPill.current, hovered.current && !hovered.current.dataset.active ? hovered.current : null);
  }, [mobileView, place]);

  React.useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const box = tabContainerRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      if (box.offsetWidth === 0 && box.offsetHeight === 0) return;
      place(activePill.current, box.querySelector<HTMLElement>("[data-tab][data-active='true']"), true);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [place]);

  const showOnly = (...views: MobileView[]) =>
    views.includes(mobileView) ? '' : 'max-lg:hidden';

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* ── 1. Page Title (desktop) ── */}
      <div className="hidden lg:flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
            <CalendarCheck className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
            My Attendance
          </h1>
        </div>
        <span className="inline-flex items-center h-9 px-3 sm:px-3.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] sm:text-xs font-medium text-slate-600 dark:text-zinc-300 shadow-2xs tabular-nums shrink-0">
          {currentMonthMetrics.recordedDays} of {currentMonthMetrics.total} days logged
        </span>
      </div>

      {/* ── 2. Mobile Only: Sticky Today / Calendar / History Switcher ── */}
      <div className="sticky -top-4 z-20 -mx-4 !-mt-4 px-4 pt-2 pb-2 bg-background/95 backdrop-blur-sm border-b border-border/40 lg:hidden">
        <div
          ref={tabContainerRef}
          className="relative flex items-center p-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs select-none"
          onPointerOver={(event) => {
            const target = (event.target as HTMLElement).closest<HTMLElement>("[data-tab]");
            hovered.current = target ?? null;
            place(hoverPill.current, target && !target.dataset.active ? target : null);
          }}
          onPointerLeave={() => {
            hovered.current = null;
            place(hoverPill.current, null);
          }}
        >
          {/* Sliding Hover Pill */}
          <div
            ref={hoverPill}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-slate-100 dark:bg-zinc-800 opacity-0 will-change-transform"
          />

          {/* Sliding Active Pill */}
          <div
            ref={activePill}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-[#0D9488] opacity-0 shadow-2xs will-change-transform"
          />

          {MOBILE_TABS.map(({ id, label, icon: Icon }) => {
            const isActive = mobileView === id;
            return (
              <button
                key={id}
                type="button"
                data-tab
                data-active={isActive ? "true" : undefined}
                onClick={() => setMobileView(id)}
                className={cn(
                  "relative z-10 flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-colors duration-200 outline-none select-none cursor-pointer",
                  isActive
                    ? "text-white font-bold"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className={cn("size-4 shrink-0 transition-transform", isActive ? "stroke-[2.2]" : "stroke-[1.8]")} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 3. Five Current Month Summary Metric Cards ── */}
      <MonthlyMetricCards
        metrics={currentMonthMetrics}
        currentRealMonth={currentRealMonth}
        currentRealYear={currentRealYear}
        className={showOnly('calendar')}
      />

      {/* ── 4. Three-Column Main Dashboard Layout ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 items-stretch gap-4 sm:gap-5">
        {/* ── Left Column: Interactive Month Calendar (4 cols on xl) ── */}
        <AttendanceCalendar
          calYear={calYear}
          calMonth={calMonth}
          todayStr={todayStr}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onGoToday={handleGoToday}
          calendarRecords={calendarRecords}
          className={cn('xl:h-full', showOnly('calendar'))}
        />

        {/* ── Middle Column: Today's Attendance (4 cols on xl) ── */}
        <div className={cn('xl:col-span-4 min-w-0 flex flex-col', showOnly('today'))}>
          <TodayAttendanceCard
            todayRecord={todayRecord}
            isCheckingIn={isCheckingIn}
            onCheckInToggle={handleCheckInToggle}
            onOpenQRScan={() => setQrScanModalOpen(true)}
            metrics={currentMonthMetrics}
          />
        </div>

        {/* ── Right Column: Recent Attendance + Breakdown (4 cols on xl) ── */}
        <div className={cn('md:col-span-2 xl:col-span-4 flex flex-col gap-4 min-w-0', mobileView === 'calendar' && 'max-lg:hidden')}>
          <RecentAttendanceList
            recentRecords={recentRecords}
            currentRealMonth={currentRealMonth}
            currentRealYear={currentRealYear}
            onSelectDate={setSelectedDate}
            onOpenViewAll={() => setViewAllModalOpen(true)}
            className={cn('xl:flex-1', showOnly('history'))}
          />

          <div className={showOnly('today')}>
            <AttendanceBreakdownCard metrics={currentMonthMetrics} />
          </div>
        </div>
      </div>

      {/* ── View All Attendance Modal ── */}
      <AttendanceHistoryDialog
        open={viewAllModalOpen}
        onOpenChange={setViewAllModalOpen}
        currentRealMonth={currentRealMonth}
        currentRealYear={currentRealYear}
        currentMonthRecords={currentMonthRecords}
      />

      {/* ── Camera & Code QR Scanner Modal ── */}
      <TeacherQRScanModal
        open={qrScanModalOpen}
        onOpenChange={setQrScanModalOpen}
        onScanSuccess={refetch}
        todayStr={todayStr}
      />
    </div>
  );
}
