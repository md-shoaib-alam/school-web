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
    <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 items-start lg:items-center justify-between">
      {/* Top row on mobile: Title on left, View Switcher on right */}
      <div className="flex items-center justify-between gap-3 w-full lg:w-auto">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="size-9 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
            <Calendar className="size-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-semibold leading-tight truncate">Weekly Timetable</h2>
            {currentClass && (
              <p className="text-xs sm:text-sm text-muted-foreground truncate">
                {`${currentClass.name}-${currentClass.section}`}
              </p>
            )}
          </div>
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
          className="flex-1 min-w-0 h-9 rounded-full lg:w-56"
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
            <Settings className="size-3.5 sm:mr-1.5" aria-hidden="true" />
            <span className="hidden sm:inline">Settings</span>
          </Button>
        )}

        {selectedClass && canCreate && (
          <Button
            size="sm"
            onClick={onManageClick}
            className="h-9 rounded-full px-3.5 sm:px-4 text-xs font-semibold bg-[#0D9488] text-white hover:bg-[#0F766E] shadow-2xs transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="size-3.5 mr-1.5" aria-hidden="true" />
            <span>Manage</span>
          </Button>
        )}
      </div>
    </div>
  );
}
