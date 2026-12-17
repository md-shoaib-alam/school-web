"use client";

import { apiFetch } from "@/lib/api";
import React, { useEffect, useCallback, useReducer } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Save, CheckCircle2, Settings } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/store/use-app-store";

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
import { ClassSettingsCard } from "./class-settings-card";
import { AttendanceSettingsCard } from "./attendance-settings-card";

export function AdminSchoolSettings() {
  const { currentTenantId } = useAppStore();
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
    <div className="space-y-4 sm:space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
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
        <AttendanceSettingsCard key={currentTenantId} />

        <WorkingDaysSettingsCard
          workingDays={state.workingDays}
          onToggleDay={toggleDay}
          onQuickSelect={quickSelect}
        />

        <MarksheetSettingsCard
          defaultMarksheetTemplateId={state.defaultMarksheetTemplateId}
          enableModalMarksheetPreview={state.enableModalMarksheetPreview}
          onTemplateChange={handleTemplateChange}
          onToggleMarksheetPreview={handleToggleMarksheetPreview}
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

      {/* Summary and Save Footer */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 sm:p-4 bg-card border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-2xs">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
          <CheckCircle2
            className={`size-4 shrink-0 ${
              state.hasChanges ? "text-amber-500" : "text-[#0D9488] dark:text-teal-300"
            }`}
          />
          {state.hasChanges ? (
            <span>You have unsaved changes.</span>
          ) : (
            <span>All changes saved.</span>
          )}
        </div>

        <Button
          onClick={handleSave}
          disabled={state.saving || !state.hasChanges}
          className="h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold px-5 w-full sm:w-auto cursor-pointer"
        >
          {state.saving ? (
            <>
              <Loader2 className="size-3.5 mr-1.5 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save className="size-3.5 mr-1.5" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
