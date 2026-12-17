"use client";
import { SchoolCodeField } from "@/components/SchoolCodeField";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  FileText,
  Hash,
  Info,
  ListChecks,
  Loader2,
  Save,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";
import { useAcademicYears } from "@/features/academics/hooks/use-academic-years";
import {
  parseStudentsSettings,
  previewId,
  shortSchoolYear,
  type IdRuleSettings,
  type StudentsSettings,
} from "./settings-format";

import { CARD, CARD_HEAD, FIELD, Field, RuleCard, TintedIcon } from "./RuleCard";

function PreviewPanel({
  icon,
  label,
  value,
  loading,
}: {
  icon: typeof Hash;
  label: string;
  value: string | null;
  loading: boolean;
}) {
  const Icon = icon;
  return (
    <div className="rounded-xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-200/70 dark:border-zinc-800 p-4">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
        <Icon className="size-3.5" />
        {label}
      </div>
      {loading ? (
        <div className="mt-2 h-[22px] w-32 rounded-md bg-slate-200/70 dark:bg-zinc-800 animate-pulse" />
      ) : value ? (
        <div className="mt-2 text-[15px] font-semibold tracking-tight text-slate-800 dark:text-zinc-100 font-mono">
          {value}
        </div>
      ) : (
        <div className="mt-2 text-[13px] text-slate-500 dark:text-zinc-400">
          Auto-generation is off — entered manually during admission.
        </div>
      )}
    </div>
  );
}

function AdminStudentsSettingsContent() {
  const currentTenantId = useAppStore((s) => s.currentTenantId);
  const { academicYears = [] } = useAcademicYears(); const year = academicYears.find((y: any) => y.isCurrent) ?? academicYears[0];
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery<Record<string, unknown>>({
    queryKey: ["student-settings", currentTenantId],
    queryFn: async () => {
      const res = await apiFetch("/api/student-settings");
      if (!res.ok) throw new Error("Failed to load settings");
      return res.json();
    },
    enabled: Boolean(currentTenantId),
  });

  const saved = useMemo(() => parseStudentsSettings(data), [data]);

  // A draft that is null until the admin actually edits something, so the form follows
  // the query without an effect copying one into the other.
  const [draft, setDraft] = useState<StudentsSettings | null>(null);
  const settings = draft ?? saved;

  const patch = (next: Partial<StudentsSettings>) =>
    setDraft((prev) => ({ ...(prev ?? saved), ...next }));
  const patchRule = (key: "studentId" | "admissionNo") => (next: Partial<IdRuleSettings>) =>
    setDraft((prev) => {
      const base = prev ?? saved;
      return { ...base, [key]: { ...base[key], ...next } };
    });

  const preview = useMemo(
    () => ({
      studentId: previewId(settings.studentId, {
        schoolCode: settings.schoolCode,
        calendarYear: String(new Date().getFullYear()),
        schoolYear: shortSchoolYear(year?.name),
      }),
      admissionNo: previewId(settings.admissionNo, {
        schoolCode: settings.schoolCode,
        calendarYear: String(new Date().getFullYear()),
        schoolYear: shortSchoolYear(year?.name),
      }),
    }),
    [settings, year?.name],
  );

  const handleSave = async () => {
    if (!currentTenantId) return;
    if (!settings.schoolCode.trim()) {
      toast.error("School code is required — it is part of the IDs you generate.");
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch("/api/student-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({...settings,previousCode:saved.schoolCode}),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { error?: string }).error || "Failed to save settings");
      }
      toast.success("Student settings saved.");
      // The draft is cleared rather than kept, so the card re-reads the row it just
      // wrote and the preview proves the save landed.
      setDraft(null);
      queryClient.invalidateQueries({queryKey:["school-operations",currentTenantId]});
      queryClient.invalidateQueries({queryKey:["school-code",currentTenantId]});
      queryClient.invalidateQueries({ queryKey: ["student-settings", currentTenantId] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-lg sm:text-[26px] font-semibold tracking-tight font-[family-name:var(--font-lexend)] text-[#0F172A] dark:text-zinc-50">
          Settings
        </h1>
        <p className="hidden sm:block mt-1 text-[13px] text-slate-500 dark:text-zinc-400">
          Configure how admissions, student IDs, and defaults work in this school.
        </p>
      </div>

      {isError && (
        <div className="rounded-xl border border-amber-200/80 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 px-4 py-3 text-[13px] text-amber-800 dark:text-amber-200">
          Could not load your saved settings, so the defaults are shown. Saving now would
          overwrite what is stored — reload the page before trying again.
        </div>
      )}

      <section className={CARD}>
        <div className={CARD_HEAD}>
          <TintedIcon
            icon={Sparkles}
            tint="bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300"
          />
          <div className="flex-1 min-w-0">
            <div className="text-[14px] sm:text-[15px] font-semibold text-slate-800 dark:text-zinc-100">
              Next to be allocated
            </div>
            <div className="text-[12px] text-slate-500 dark:text-zinc-400">
              The exact IDs the next admitted student will receive, based on your saved settings.
            </div>
          </div>
        </div>
        <div className="p-4 sm:p-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <PreviewPanel
              icon={Hash}
              label="Next student ID"
              value={preview.studentId}
              loading={isLoading}
            />
            <PreviewPanel
              icon={FileText}
              label="Next admission number"
              value={preview.admissionNo}
              loading={isLoading}
            />
          </div>
          <div className="flex items-center gap-2 text-[12px] text-slate-500 dark:text-zinc-400">
            <Info className="size-3.5 shrink-0" />
            Reflects saved settings — save your changes to update this.
          </div>
        </div>
      </section>

      <section className={CARD}>
        <div className={CARD_HEAD}>
          <TintedIcon
            icon={Building2}
            tint="bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300"
          />
          <div className="flex-1 min-w-0">
            <div className="text-[14px] sm:text-[15px] font-semibold text-slate-800 dark:text-zinc-100">
              School Code
            </div>
            <div className="text-[12px] text-slate-500 dark:text-zinc-400">
              A short code that identifies your school (e.g., DPS, KV01)
            </div>
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <SchoolCodeField label="School code" value={settings.schoolCode} onChange={schoolCode => patch({schoolCode})} />
        </div>
      </section>

      <RuleCard
        icon={Hash}
        iconTint="bg-emerald-50 text-emerald-600 dark:bg-emerald-900/25 dark:text-emerald-400"
        title="Student ID Auto-Generation"
        description="Automatically generate unique student IDs during admission"
        rule={settings.studentId}
        schoolCode={settings.schoolCode}
        academicYear={year?.name}
        onChange={patchRule("studentId")}
      />

      <RuleCard
        icon={FileText}
        iconTint="bg-emerald-50 text-emerald-600 dark:bg-emerald-900/25 dark:text-emerald-400"
        title="Admission Number Auto-Generation"
        description="Automatically generate unique admission numbers during admission"
        rule={settings.admissionNo}
        schoolCode={settings.schoolCode}
        academicYear={year?.name}
        onChange={patchRule("admissionNo")}
      />

      <section className={CARD}>
        <div className={CARD_HEAD}>
          <TintedIcon
            icon={ListChecks}
            tint="bg-amber-50 text-amber-600 dark:bg-amber-900/25 dark:text-amber-400"
          />
          <div className="flex-1 min-w-0">
            <div className="text-[14px] sm:text-[15px] font-semibold text-slate-800 dark:text-zinc-100">
              Roll Number Auto-Assignment
            </div>
            <div className="text-[12px] text-slate-500 dark:text-zinc-400">
              Automatically assign roll numbers during admission
            </div>
          </div>
          <Switch
            checked={settings.rollNumber.enabled}
            onCheckedChange={(checked) =>
              patch({ rollNumber: { ...settings.rollNumber, enabled: checked } })
            }
            aria-label="Roll Number Auto-Assignment enabled"
          />
          <div className="w-6" />
        </div>
        <div
          className={`p-4 sm:p-5 transition-opacity ${settings.rollNumber.enabled ? "" : "opacity-60"}`}
        >
          <Field label="Starting number" helper="The first roll number to assign (usually 1)">
            <Input
              value={settings.rollNumber.startingNumber}
              disabled={!settings.rollNumber.enabled}
              inputMode="numeric"
              onChange={(e) =>
                patch({
                  rollNumber: {
                    ...settings.rollNumber,
                    startingNumber: e.target.value.replace(/\D/g, "").slice(0, 10),
                  },
                })
              }
              placeholder="1"
              className={`${FIELD} max-w-md`}
            />
          </Field>
        </div>
      </section>

      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={saving || isLoading}
          className="w-full sm:w-auto min-w-[150px] bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-full h-10 text-xs font-semibold shadow-2xs cursor-pointer"
        >
          {saving ? (
            <>
              <Loader2 className="size-4 mr-2 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save className="size-4 mr-2" />
              Save Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

export function AdminStudentsSettings() {
  return <AdminStudentsSettingsContent />;
}

export default AdminStudentsSettings;
