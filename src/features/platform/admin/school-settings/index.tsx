"use client";

import { apiFetch } from "@/lib/api";
import React, { useEffect, useCallback, useReducer } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, Loader2, Settings } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/store/use-app-store";
import { FixedDock } from "@/components/shared/fixed-dock";
import { cn } from "@/lib/utils";

// Import modular types, cards, and reducers from school-settings/ subfolder
import {
  DayKey,
  TenantSettings,
  initialState,
  settingsReducer,
} from "./types";
import { WorkingDaysSettingsCard } from "./working-days-card";
import { MarksheetSettingsCard } from "./marksheet-settings-card";
import { PrintSheetSettingsCard } from "./print-sheet-settings-card";
import { AdmitCardSettingsCard } from "./admit-card-settings-card";
import { DashboardSettingsCard } from "./dashboard-settings-card";
import { ClassSettingsCard } from "./class-settings-card";
import { AttendanceSettingsCard } from "./attendance-settings-card";

export function AdminSchoolSettings() {
  const { currentTenantId, sidebarOpen } = useAppStore();
  const [state, dispatch] = useReducer(settingsReducer, initialState);

  const fetchSettings = useCallback(async () => {
    if (!currentTenantId) return;
    dispatch({ type: "FETCH_START" });
    try {
      const res = await apiFetch("/api/tenant-settings");
      if (!res.ok) throw new Error();
      const data: TenantSettings = await res.json();
      dispatch({ type: "FETCH_SUCCESS", payload: data });
    } catch {
      dispatch({ type: "FETCH_ERROR" });
      toast.error("Failed to load settings. Using default configuration.");
    }
  }, [currentTenantId]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const toggleDay = (dayKey: DayKey) => {
    if (state.workingDays.has(dayKey) && state.workingDays.size <= 1) {
      toast.error("At least one working day must be selected.");
      return;
    }
    dispatch({ type: "TOGGLE_DAY", dayKey });
  };

  const quickSelect = (days: DayKey[]) => {
    dispatch({ type: "QUICK_SELECT_DAYS", days });
  };

  const handleTemplateChange = (val: string) => {
    dispatch({ type: "SET_MARKSHEET_TEMPLATE", templateId: val });
  };

  const handleToggleMarksheetPreview = (checked: boolean) => {
    dispatch({ type: "TOGGLE_MARKSHEET_PREVIEW", checked });
  };

  const handleToggleTabulationPreview = (checked: boolean) => {
    dispatch({ type: "TOGGLE_TABULATION_PREVIEW", checked });
  };

  const handleToggleAdmitCardPreview = (checked: boolean) => {
    dispatch({ type: "TOGGLE_ADMIT_CARD_PREVIEW", checked });
  };

  const handleToggleGradeSelection = (checked: boolean) => {
    dispatch({ type: "TOGGLE_GRADE_SELECTION", checked });
  };

  const handleSave = async () => {
    if (!currentTenantId) return;
    if (state.workingDays.size === 0) {
      toast.error("At least one working day must be selected.");
      return;
    }

    dispatch({ type: "SAVE_START" });
    try {
      const settings = {
        ...(state.initialSettings || {}),
        workingDays: Array.from(state.workingDays),
        defaultMarksheetTemplateId: state.defaultMarksheetTemplateId,
        enableModalTabulationPreview: state.enableModalTabulationPreview,
        enableModalMarksheetPreview: state.enableModalMarksheetPreview,
        enableModalAdmitCardPreview: state.enableModalAdmitCardPreview,
        enableGradeSelection: state.enableGradeSelection,
      };

      const res = await apiFetch("/api/tenant-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save settings");
      }

      dispatch({
        type: "SAVE_SUCCESS",
        payload: {
          workingDays: Array.from(state.workingDays),
          defaultMarksheetTemplateId: state.defaultMarksheetTemplateId,
          enableModalTabulationPreview: state.enableModalTabulationPreview,
          enableModalMarksheetPreview: state.enableModalMarksheetPreview,
          enableModalAdmitCardPreview: state.enableModalAdmitCardPreview,
          enableGradeSelection: state.enableGradeSelection,
        },
      });
      toast.success("School settings saved successfully.");
    } catch (err) {
      dispatch({ type: "SAVE_ERROR" });
      toast.error(
        err instanceof Error ? err.message : "Failed to save settings",
      );
    }
  };

  if (state.loading) {
    return (
      <div className="space-y-4 sm:space-y-5" aria-busy="true">
        <span className="sr-only" role="status">Loading school settings…</span>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Skeleton className="h-9 w-44 rounded-full" />
          <Skeleton className="h-9 w-36 rounded-full" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 pb-20">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 shrink-0">
            <Settings className="size-3.5" aria-hidden="true" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            School Settings
          </h1>
        </div>
        <p className="text-xs text-muted-foreground hidden sm:block">
          Configure school preferences and template defaults
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="flex flex-col gap-4 min-w-0">
          <AttendanceSettingsCard key={currentTenantId} />

          <DashboardSettingsCard />

          <MarksheetSettingsCard
            defaultMarksheetTemplateId={state.defaultMarksheetTemplateId}
            enableModalMarksheetPreview={state.enableModalMarksheetPreview}
            onTemplateChange={handleTemplateChange}
            onToggleMarksheetPreview={handleToggleMarksheetPreview}
          />
        </div>

        <div className="flex flex-col gap-4 min-w-0">
          <WorkingDaysSettingsCard
            workingDays={state.workingDays}
            onToggleDay={toggleDay}
            onQuickSelect={quickSelect}
          />

          <ClassSettingsCard
            enableGradeSelection={state.enableGradeSelection}
            onToggleGradeSelection={handleToggleGradeSelection}
          />

          <PrintSheetSettingsCard
            enableModalTabulationPreview={state.enableModalTabulationPreview}
            onToggleTabulationPreview={handleToggleTabulationPreview}
          />

          <AdmitCardSettingsCard
            enableModalAdmitCardPreview={state.enableModalAdmitCardPreview}
            onToggleAdmitCardPreview={handleToggleAdmitCardPreview}
          />
        </div>
      </div>

      {/* Floating Capsule Save Bar (matching Attendance) */}
      <FixedDock
        className={cn(
          "fixed bottom-5 sm:bottom-6 z-40 pointer-events-none px-2.5 sm:px-4 transition-[left,right] duration-300 ease-spring",
          sidebarOpen ? "left-0 right-0 lg:left-[298px] lg:right-2.5" : "left-0 right-0 lg:left-[82px] lg:right-2.5"
        )}
      >
        <div className="pointer-events-auto flex justify-center w-full">
          <div
            role="status"
            aria-live="polite"
            className="w-fit max-w-full flex items-center justify-center gap-2 sm:gap-2.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md px-2 sm:px-2.5 py-1.5 shadow-lg animate-in slide-in-from-bottom-2 duration-300"
          >
            <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] sm:text-xs font-medium text-slate-600 dark:text-zinc-300 whitespace-nowrap">
              <span
                className={cn(
                  "size-1.5 rounded-full shrink-0",
                  state.hasChanges ? "bg-amber-500" : "bg-brand"
                )}
              />
              <span>
                {state.hasChanges ? "Unsaved changes" : "All changes saved"}
              </span>
            </div>

            {!state.hasChanges && !state.saving ? (
              <div className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 border border-brand/20 select-none cursor-default whitespace-nowrap shrink-0">
                <Check className="size-3.5 shrink-0" />
                <span>Saved</span>
              </div>
            ) : (
              <Button
                type="button"
                onClick={handleSave}
                disabled={state.saving || !state.hasChanges}
                className="h-7.5 sm:h-8 px-3 sm:px-4 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground text-[11px] sm:text-xs font-semibold gap-1.5 shadow-xs cursor-pointer active:scale-[0.97] disabled:opacity-70 whitespace-nowrap shrink-0"
              >
                {state.saving ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>Saving…</span>
                  </>
                ) : (
                  <>
                    <Check className="size-3.5" />
                    <span>Save Changes</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </FixedDock>
    </div>
  );
}
