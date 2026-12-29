"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen, Clock, CalendarDays, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface EmptyTimetableStateProps {
  selectedClass?: string;
  classes?: any[];
  onClassSelect?: (id: string) => void;
  onManageClick?: () => void;
  canCreate?: boolean;
}

export function EmptyTimetableState({
  selectedClass,
  classes = [],
  onClassSelect,
  onManageClick,
  canCreate = true,
}: EmptyTimetableStateProps) {
  const [guideOpen, setGuideOpen] = useState(false);

  const handleManage = () => {
    if (!selectedClass && classes.length > 0) {
      onClassSelect?.(classes[0].id);
      setTimeout(() => {
        onManageClick?.();
      }, 50);
      return;
    }
    onManageClick?.();
  };

  const noClassSelected = !selectedClass;
  const firstClass = classes[0];
  const firstClassLabel = firstClass
    ? `${firstClass.name}${firstClass.section ? `-${firstClass.section}` : ""}`
    : "";

  return (
    <div className="flex flex-col items-center justify-center py-6 sm:py-8 md:py-10 px-4 text-center animate-in fade-in-50 duration-300">
      {/* 3D Timetable Illustration */}
      <div className="relative mb-3 sm:mb-4 flex items-center justify-center">
        <img
          src="/assets/admin/timetable.avif"
          alt={noClassSelected ? "Select a class" : "No timetable records"}
          className="w-36 h-36 sm:w-44 sm:h-44 md:w-48 md:h-48 object-contain drop-shadow-sm select-none pointer-events-none"
          loading="eager"
        />
      </div>

      {/* Main Heading */}
      <h3 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
        {noClassSelected ? "Select a class to view timetable" : "No timetable records found"}
      </h3>

      {/* Description */}
      <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto mt-2 sm:mt-2.5 leading-relaxed">
        {noClassSelected
          ? "Choose a class from the \"Select Class\" menu above to view or manage its weekly timetable."
          : "Create class timetables to organize subjects, teachers and time slots for your classes. Use the \"Manage\" button above to get started."}
      </p>

      {/* Primary Action Button */}
      {noClassSelected && firstClass && onClassSelect ? (
        <Button
          onClick={() => onClassSelect(firstClass.id)}
          className="mt-5 bg-brand hover:bg-brand/90 text-brand-foreground font-medium rounded-full h-10 px-5 shadow-md hover:shadow-lg transition-all duration-200 inline-flex items-center gap-2 cursor-pointer active:scale-95"
        >
          <CalendarDays className="size-4" />
          <span>View {firstClassLabel} Timetable</span>
        </Button>
      ) : (
        canCreate && (
          <Button
            onClick={handleManage}
            className="mt-5 bg-brand hover:bg-brand/90 text-brand-foreground font-medium rounded-full h-10 px-5 shadow-md hover:shadow-lg transition-all duration-200 inline-flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <Plus className="size-4" />
            <span>Manage Timetable</span>
          </Button>
        )
      )}

      {/* Learn more helper link */}
      <button
        type="button"
        onClick={() => setGuideOpen(true)}
        className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer transition-colors"
      >
        <BookOpen className="size-3.5" />
        <span>Learn more about timetable setup</span>
      </button>

      {/* Timetable Setup Quick Guide Modal */}
      <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <CalendarDays className="size-5 text-emerald-600" />
              Timetable Setup Guide
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Follow these simple steps to set up and manage class timetables.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3.5 py-2 text-left">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-muted border ">
              <div className="size-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                1
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-foreground">Configure Working Days</p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Use the Settings (⚙) icon to choose which days of the week school is in session.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-muted border ">
              <div className="size-7 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                2
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-foreground">Select a Class & Add Periods</p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Click &ldquo;Manage Timetable&rdquo; to add slots with start and end times, assign subjects and teachers, or add custom break labels.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-muted border ">
              <div className="size-7 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                3
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-foreground">Copy Across Days & Save</p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Use &ldquo;Copy to all days&rdquo; to replicate a standard day schedule instantly across the whole week.
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="bg-brand hover:bg-brand/90 text-brand-foreground rounded-xl text-xs h-9 px-4"
            >
              Got it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
