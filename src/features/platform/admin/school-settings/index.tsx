"use client";

import { apiFetch } from "@/lib/api";
import React, { useEffect, useCallback, useReducer, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Settings } from "lucide-react";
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
import { DashboardSettingsCard } from "./dashboard-settings-card";
import { ClassSettingsCard } from "./class-settings-card";
import { AttendanceSettingsCard } from "./attendance-settings-card";

export function AdminSchoolSettings() {
  const { currentTenantId } = useAppStore();
  const [state, dispatch] = useReducer(settingsReducer, initialState);
  const latestSettingsRef = useRef<Partial<TenantSettings>>({});

  const fetchSettings = useCallback(async () => {
    if (!currentTenantId) return;
    dispatch({ type: "FETCH_START" });
    try {
      const res = await apiFetch("/api/tenant-settings");
      if (!res.ok) throw new Error();
      const data: TenantSettings = await res.json();
      latestSettingsRef.current = data || {};
      dispatch({ type: "FETCH_SUCCESS", payload: data });
    } catch {
      dispatch({ type: "FETCH_ERROR" });
      toast.error("Failed to load settings. Using default configuration.");
    }
  }, [currentTenantId]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const persistPatch = useCallback(
    async (patch: Partial<TenantSettings>, successMessage: string) => {
      if (!currentTenantId) return;
      const previous = latestSettingsRef.current;
      const next: Partial<TenantSettings> = { ...previous, ...patch };
      latestSettingsRef.current = next;
      dispatch({ type: "SAVE_START" });
      try {
        const res = await apiFetch("/api/tenant-settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ settings: next }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || "Failed to save settings");
        }
        dispatch({
          type: "SAVE_SUCCESS",
          payload: {
            workingDays: (next.workingDays ?? Array.from(state.workingDays)) as DayKey[],
            defaultMarksheetTemplateId:
              next.defaultMarksheetTemplateId ?? state.defaultMarksheetTemplateId,
            enableModalTabulationPreview:
              next.enableModalTabulationPreview ?? state.enableModalTabulationPreview,
            enableModalMarksheetPreview:
              next.enableModalMarksheetPreview ?? state.enableModalMarksheetPreview,
            enableModalAdmitCardPreview:
              next.enableModalAdmitCardPreview ?? state.enableModalAdmitCardPreview,
            enableGradeSelection:
              next.enableGradeSelection ?? state.enableGradeSelection,
          },
        });
        toast.success(successMessage);
      } catch (err) {
        latestSettingsRef.current = previous;
        dispatch({ type: "FETCH_SUCCESS", payload: previous as TenantSettings });
        dispatch({ type: "SAVE_ERROR" });
        toast.error(
          err instanceof Error ? err.message : "Failed to save settings",
        );
      }
    },
    [currentTenantId, state],
  );

  const toggleDay = (dayKey: DayKey) => {
    if (state.workingDays.has(dayKey) && state.workingDays.size <= 1) {
      toast.error("At least one working day must be selected.");
      return;
    }
    const nextDays = new Set(state.workingDays);
    if (nextDays.has(dayKey)) nextDays.delete(dayKey);
    else nextDays.add(dayKey);
    dispatch({ type: "TOGGLE_DAY", dayKey });
    void persistPatch(
      { workingDays: Array.from(nextDays) },
      "Working days updated.",
    );
  };

  const quickSelect = (days: DayKey[]) => {
    dispatch({ type: "QUICK_SELECT_DAYS", days });
    void persistPatch({ workingDays: days }, "Working days updated.");
  };

  const handleTemplateChange = (val: string) => {
    dispatch({ type: "SET_MARKSHEET_TEMPLATE", templateId: val });
    void persistPatch(
      { defaultMarksheetTemplateId: val },
      "Marksheet template updated.",
    );
  };

  const handleToggleMarksheetPreview = (checked: boolean) => {
    dispatch({ type: "TOGGLE_MARKSHEET_PREVIEW", checked });
    void persistPatch(
      { enableModalMarksheetPreview: checked },
      `Marksheet preview modal ${checked ? "enabled" : "disabled"}.`,
    );
  };

  const handleToggleTabulationPreview = (checked: boolean) => {
    dispatch({ type: "TOGGLE_TABULATION_PREVIEW", checked });
    void persistPatch(
      { enableModalTabulationPreview: checked },
      `Print sheet modal ${checked ? "enabled" : "disabled"}.`,
    );
  };

  const handleToggleAdmitCardPreview = (checked: boolean) => {
    dispatch({ type: "TOGGLE_ADMIT_CARD_PREVIEW", checked });
    void persistPatch(
      { enableModalAdmitCardPreview: checked },
      `Admit card preview modal ${checked ? "enabled" : "disabled"}.`,
    );
  };

  const handleToggleGradeSelection = (checked: boolean) => {
    dispatch({ type: "TOGGLE_GRADE_SELECTION", checked });
    void persistPatch(
      { enableGradeSelection: checked },
      `Class level selection ${checked ? "enabled" : "disabled"}.`,
    );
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
          <span className="grid size-4 place-items-center text-brand dark:text-blue-400 shrink-0">
            <Settings className="size-3.5" aria-hidden="true" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            School Settings
          </h1>
        </div>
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
    </div>
  );
}
