"use client";

import {PeopleAccess} from "./PeopleAccess";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, Loader2, Save, Eye, Plus, Pencil, Trash2, Users } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

const MODULE_META: { key: string; label: string; desc: string }[] = [
  { key: "students", label: "Students", desc: "Student profiles, details & roster" },
  { key: "admissions", label: "Admissions", desc: "New student admissions & onboarding" },
  { key: "promotions", label: "Promotions", desc: "Class-to-class student promotions" },
  { key: "parents", label: "Parents", desc: "Parent directory, guardian contacts & mobile" },
  { key: "teachers", label: "Teachers", desc: "Teacher profiles & class assignments" },
  { key: "staff", label: "Staff", desc: "Non-teaching staff & administration" },
  { key: "classes", label: "Classes", desc: "Classes, sections & enrollments" },
  { key: "subjects", label: "Subjects", desc: "Subjects & curriculum mapping" },
  { key: "attendance", label: "Attendance", desc: "Daily & monthly student attendance" },
  { key: "fees", label: "Fees", desc: "Fee structures, dues, invoices & receipts" },
  { key: "expenses", label: "Expenses", desc: "School expenses & vouchers" },
  { key: "grades", label: "Grades", desc: "Grade scales & evaluations" },
  { key: "exams", label: "Exams", desc: "Exam schedules, marks & report cards" },
  { key: "certificates", label: "Certificates", desc: "Bonafide, TC & ID cards" },
  { key: "reports", label: "Reports", desc: "Analytics, registers & exports" },
  { key: "notices", label: "Notices", desc: "School notices & announcements" },
  { key: "events", label: "Events", desc: "School calendar & events" },
  { key: "timetable", label: "Timetable", desc: "Class & teacher timetables" },
  { key: "tickets", label: "Tickets", desc: "Help & support tickets" },
  { key: "transport", label: "Transport", desc: "Bus routes & vehicles" },
  { key: "leaves", label: "Leaves", desc: "Staff & student leave requests" },
  { key: "settings", label: "Settings", desc: "School & student ID settings" },
];

const ACTIONS: { key: "view" | "create" | "edit" | "delete"; label: string; icon: React.ReactNode }[] = [
  { key: "view", label: "Read", icon: <Eye className="size-3" /> },
  { key: "create", label: "Create", icon: <Plus className="size-3" /> },
  { key: "edit", label: "Edit", icon: <Pencil className="size-3" /> },
  { key: "delete", label: "Delete", icon: <Trash2 className="size-3" /> },
];

interface AiPermissionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenantId: string | null;
}

export function AiPermissionsDialog({
  open,
  onOpenChange,
  tenantId,
}: AiPermissionsDialogProps) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"modules" | "people">("modules");
  const [draft, setDraft] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);

  const { data, isLoading } = useQuery<{
    permissions: Record<string, string[]>;
  }>({
    queryKey: ["ai-chat-permissions", tenantId],
    enabled: Boolean(open && tenantId),
    queryFn: async () => {
      const res = await apiFetch("/api/ai-chat/permissions");
      if (!res.ok) throw new Error("Could not load permissions");
      return res.json();
    },
  });

  const [previousPermissions, setPreviousPermissions] = useState<Record<string, string[]>>();
  if (previousPermissions !== (data?.permissions)) {
    setPreviousPermissions(data?.permissions);
    if (data?.permissions) {
      setDraft(data.permissions);
    }
  }

  const toggleAction = (moduleKey: string, actionKey: string) => {
    setDraft((prev) => {
      const current = prev[moduleKey] || [];
      const exists = current.includes(actionKey);
      const next = exists
        ? current.filter((a) => a !== actionKey)
        : [...current, actionKey];
      return { ...prev, [moduleKey]: next };
    });
  };

  const toggleRowAll = (moduleKey: string) => {
    setDraft((prev) => {
      const current = prev[moduleKey] || [];
      const allSelected = ACTIONS.every((a) => current.includes(a.key));
      return {
        ...prev,
        [moduleKey]: allSelected ? [] : ACTIONS.map((a) => a.key),
      };
    });
  };

  const applyPreset = (preset: "read" | "full" | "clear") => {
    if (preset === "clear") {
      setDraft({});
      return;
    }
    const next: Record<string, string[]> = {};
    for (const m of MODULE_META) {
      next[m.key] = preset === "read" ? ["view"] : ACTIONS.map((a) => a.key);
    }
    setDraft(next);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await apiFetch("/api/ai-chat/permissions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissions: draft }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save AI permissions");
      }
      toast.success("AI permissions updated");
      queryClient.invalidateQueries({ queryKey: ["ai-chat-permissions", tenantId] });
      queryClient.invalidateQueries({ queryKey: ["ai-chat-status", tenantId] });
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save AI permissions");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl rounded-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-brand" />
            AI Permissions
          </DialogTitle>
          <DialogDescription className="text-xs">
            Control which school modules the assistant can read, create, edit, or delete.
          </DialogDescription>
        </DialogHeader>

        <div className="inline-flex items-center gap-1 rounded-full bg-zinc-100 dark:bg-zinc-800/80 p-1 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("modules")}
            className={`inline-flex items-center gap-1.5 h-8 rounded-full px-3.5 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "modules"
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-2xs"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            <ShieldCheck className="size-3.5" />
            <span>Modules</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("people")}
            className={`inline-flex items-center gap-1.5 h-8 rounded-full px-3.5 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "people"
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-2xs"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            <Users className="size-3.5" />
            <span>Teacher &amp; staff</span>
          </button>
        </div>

        {activeTab === "people" ? (
          <div className="flex-1 overflow-y-auto pr-1">
            {open && tenantId && <PeopleAccess key={tenantId} tenantId={tenantId} />}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-border/60">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground mr-1">
                <ShieldCheck className="size-3.5 text-brand" />
                Presets:
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyPreset("read")}
                className="h-7 rounded-full text-xs cursor-pointer"
              >
                Read Only (All)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyPreset("full")}
                className="h-7 rounded-full text-xs cursor-pointer"
              >
                Full Access (All)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyPreset("clear")}
                className="h-7 rounded-full text-xs text-destructive hover:text-destructive cursor-pointer"
              >
                Clear All
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-border/60 pr-1">
              {!data && !isLoading && <p role="alert">Could not load module permissions.</p>}
              {isLoading ? (
                <div className="flex items-center justify-center py-12 gap-2 text-xs text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  Loading permissions...
                </div>
              ) : (
                MODULE_META.map((mod) => {
                  const selected = draft[mod.key] || [];
                  const allSelected = ACTIONS.every((a) => selected.includes(a.key));
                  return (
                    <div
                      key={mod.key}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-foreground">
                            {mod.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleRowAll(mod.key)}
                            className="text-[10px] font-medium text-brand hover:underline cursor-pointer"
                          >
                            {allSelected ? "Unselect all" : "Select all"}
                          </button>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {mod.desc}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {ACTIONS.map((act) => {
                          const active = selected.includes(act.key);
                          return (
                            <button
                              key={act.key}
                              type="button"
                              onClick={() => toggleAction(mod.key, act.key)}
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                                active
                                  ? act.key === "delete"
                                    ? "bg-destructive/10 text-destructive border-destructive/30"
                                    : "bg-brand/10 text-brand border-brand/30"
                                  : "bg-muted/40 text-muted-foreground border-border/60 hover:text-foreground"
                              }`}
                            >
                              {act.icon}
                              {act.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        <DialogFooter className="pt-2 border-t border-border/60">
          {activeTab === "people" ? (
            <Button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-full bg-[#0d0d0f] hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-950 px-5"
            >
              Done
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={saving}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={saving || isLoading || !data}
                className="rounded-full bg-brand hover:bg-brand/90 text-brand-foreground gap-1.5"
              >
                {saving ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Save className="size-3.5" />
                )}
                Save Permissions
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
