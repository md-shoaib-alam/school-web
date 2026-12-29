"use client";

import { Button } from "@/components/ui/button";
import { ClassSelect } from "@/components/ui/class-select";
import { Calendar, Plus, Settings } from "lucide-react";
import type { ViewMode } from "./types";
import { TimetableToggle } from "@/components/shared/timetable-toggle";

interface TimetableHeaderProps {
  currentClass: any;
  viewMode: ViewMode;
  setViewMode: (m: ViewMode) => void;
  selectedClass: string;
  onClassChange: (id: string) => void;
  canEdit: boolean;
  canCreate: boolean;
  onSettingsClick: () => void;
  onManageClick: () => void;
}

function ViewSwitcher({
  viewMode,
  setViewMode,
}: {
  viewMode: ViewMode;
  setViewMode: (m: ViewMode) => void;
}) {
  return <TimetableToggle mode={viewMode} onChange={setViewMode} />;
}

export function TimetableHeader({
  currentClass,
  viewMode,
  setViewMode,
  selectedClass,
  onClassChange,
  canEdit,
  canCreate,
  onSettingsClick,
  onManageClick,
}: TimetableHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row gap-2.5 sm:gap-4 items-stretch lg:items-center justify-between w-full min-w-0">
      {/* Top row on mobile: Title on left, View Switcher on right */}
      <div className="flex items-center justify-between gap-2 w-full lg:w-auto min-w-0">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
          <span className="grid size-5 place-items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 shrink-0">
            <Calendar className="size-3.5" />
          </span>
          <h2 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
            Weekly Timetable
          </h2>
          {currentClass && (
            <span className="hidden sm:inline-flex items-center rounded-full bg-brand/10 dark:bg-brand/20 px-2 py-0.5 text-[10.5px] font-semibold leading-none text-brand dark:text-blue-300 whitespace-nowrap shrink-0">
              {`${currentClass.name}-${currentClass.section}`}
            </span>
          )}
        </div>

        {/* View Switcher on mobile (< lg) */}
        <div className="lg:hidden shrink-0">
          <ViewSwitcher viewMode={viewMode} setViewMode={setViewMode} />
        </div>
      </div>

      {/* Controls row: Aligned in one horizontal row on mobile */}
      <div className="flex items-center gap-2 sm:gap-3 w-full lg:w-auto">
        {/* View Switcher on desktop (>= lg) */}
        <div className="hidden lg:block shrink-0">
          <ViewSwitcher viewMode={viewMode} setViewMode={setViewMode} />
        </div>

        <ClassSelect
          value={selectedClass}
          onValueChange={onClassChange}
          placeholder="Select Class"
          className="flex-1 min-w-0 h-9 rounded-full lg:w-40"
        />

        {canEdit && (
          <Button
            variant="outline"
            size="sm"
            aria-label="Timetable Settings"
            className="size-9 p-0 sm:w-auto sm:px-3.5 sm:h-9 rounded-full text-xs font-semibold border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 shadow-2xs shrink-0 cursor-pointer"
            onClick={onSettingsClick}
            title="Timetable Settings"
          >
            <Settings className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Settings</span>
          </Button>
        )}

        {selectedClass && canCreate && (
          <Button
            size="sm"
            onClick={onManageClick}
            className="h-9 rounded-full px-3.5 sm:px-4 text-xs font-semibold bg-brand text-brand-foreground hover:bg-brand/90 shadow-2xs transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span>Manage</span>
          </Button>
        )}
      </div>
    </div>
  );
}
