"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { StudentRow } from "./ClassRegisterView";
import { labels, lessonMark, subjectName, type Lesson, type Mark, type RegisterDay } from "./period-register";

export interface PeriodEdit {
  day: RegisterDay;
  lesson: Lesson;
  students: StudentRow[];
}

const choices: Mark[] = ["present", "absent", "late", "leave"];
const selectedStyle = {
  present: "border-emerald-600 bg-emerald-600 text-white",
  absent: "border-rose-600 bg-rose-600 text-white",
  late: "border-amber-400 bg-amber-400 text-black",
  leave: "border-blue-600 bg-blue-600 text-white",
};

interface Props {
  edit: PeriodEdit;
  classId: string;
  classLabel: string;
  filtered: boolean;
  onClose: () => void;
}

export function PeriodMarkDialog({ edit, classId, classLabel, filtered, onClose }: Props) {
  const { day, lesson, students } = edit;
  const { periodNumber, timetableId, lessonVersion } = lesson;
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Record<string, Mark>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const editable = students.filter((s) => !day.entries[s.id]?.approvedLeave);
  const records = editable.flatMap(({ id }) => {
    const status = draft[id];
    return status && status !== lessonMark(day.entries[id], lesson) ? [{ studentId: id, status }] : [];
  });

  async function save() {
    if (saving || !records.length || !timetableId || !lessonVersion) return;
    setSaving(true);
    setError("");
    try {
      const response = await apiFetch("/api/period-attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId, date: day.date, periodNumber, timetableId, lessonVersion, records }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        if (response.status === 409)
          void queryClient.invalidateQueries({ queryKey: ["attendance-register-bundle"] });
        setError(result?.error || "Attendance could not be saved. Please try again.");
        return;
      }
      await Promise.all(
        [
          "attendance-register-bundle",
          "attendance-slots",
          "teacher-attendance",
          "attendance-status",
          "attendance-classes",
        ].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
      );
      toast.success(`Saved ${subjectName(lesson)} · Period ${periodNumber}`);
      onClose();
    } catch {
      setError("Could not confirm the save. Check your connection and retry.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
    >
      <DialogContent
        className="flex max-h-[90dvh] min-w-0 flex-col gap-4 overflow-hidden rounded-3xl bg-card p-5 sm:p-6 sm:max-w-[560px]"
        onInteractOutside={(event) => {
          if (records.length) event.preventDefault();
        }}
        onEscapeKeyDown={(event) => {
          if (records.length) event.preventDefault();
        }}
      >
        <DialogHeader className="min-w-0 pr-6 pb-3.5 border-b border-slate-100 dark:border-zinc-800 text-left">
          <DialogTitle className="break-words text-base sm:text-lg font-bold tracking-tight">
            {subjectName(lesson)} · Period {periodNumber}
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-[13px] tabular-nums">
            {classLabel} · {day.date} {lesson.startTime && `· ${lesson.startTime}`}
          </DialogDescription>
        </DialogHeader>
        {students.length > 1 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 rounded-2xl border border-slate-200/80 dark:border-zinc-700/70 bg-slate-50/80 dark:bg-zinc-800/45 p-3">
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Mark all
              </span>
              <span className="inline-flex items-center rounded-full bg-brand/10 dark:bg-brand/20 px-2 py-0.5 text-[10.5px] font-bold text-brand dark:text-blue-300 tabular-nums">
                {editable.length}
              </span>
              {editable.length < students.length && (
                <span className="text-[10.5px] text-muted-foreground">· leave skipped</span>
              )}
            </div>
            <div className="grid grid-cols-4 sm:flex items-center gap-1.5">
              {choices.map((status) => {
                const dotColor =
                  status === "present"
                    ? "bg-emerald-500"
                    : status === "absent"
                    ? "bg-rose-500"
                    : status === "late"
                    ? "bg-amber-400"
                    : "bg-blue-500";
                return (
                  <button
                    type="button"
                    key={status}
                    disabled={saving || !editable.length}
                    aria-label={`Mark all ${labels[status]}`}
                    className={cn(
                      "inline-flex h-8 items-center justify-center gap-1.5 rounded-full border border-border bg-white dark:bg-zinc-900 px-2.5 sm:px-3 text-[11.5px] font-semibold text-foreground transition-colors cursor-pointer disabled:opacity-50",
                      status === "present" && "hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300",
                      status === "absent" && "hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300",
                      status === "late" && "hover:border-amber-500/40 hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300",
                      status === "leave" && "hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-700 dark:hover:text-blue-300",
                    )}
                    onClick={() => setDraft(Object.fromEntries(editable.map((s) => [s.id, status])))}
                  >
                    <span className={cn("size-1.5 rounded-full shrink-0", dotColor)} />
                    <span>{labels[status]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div className="no-scrollbar min-h-0 -mr-1.5 pr-1.5 divide-y divide-slate-100 dark:divide-zinc-800/80 overflow-y-auto overscroll-contain">
          {students.map((student) => {
            const entry = day.entries[student.id];
            const current = draft[student.id] ?? lessonMark(entry, lesson);
            return (
              <div key={student.id} className="space-y-2.5 py-3" role="group" aria-label={student.name}>
                <div className="flex min-w-0 items-center justify-between gap-2">
                  <span className="min-w-0 break-words text-sm font-semibold text-foreground">{student.name}</span>
                  <span className="shrink-0 inline-flex items-center rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-[11px] font-mono font-medium text-slate-600 dark:text-zinc-300 tabular-nums">
                    {student.rollNumber ? `#${student.rollNumber}` : "—"}
                  </span>
                </div>
                {entry?.approvedLeave ? (
                  <p className="text-xs text-muted-foreground">Approved full-day leave</p>
                ) : (
                  <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                    {choices.map((status) => (
                      <button
                        type="button"
                        key={status}
                        disabled={saving}
                        aria-pressed={current === status}
                        className={cn(
                          "h-9 rounded-full border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50",
                          current === status
                            ? selectedStyle[status]
                            : "border-border bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                        onClick={() =>
                          setDraft((prev) => {
                            const next = { ...prev };
                            if (next[student.id] === status) delete next[student.id];
                            else next[student.id] = status;
                            return next;
                          })
                        }
                      >
                        {labels[status]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {error && (
          <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="flex flex-row justify-end gap-2 pt-3 border-t border-slate-100 dark:border-zinc-800">
          <Button
            variant="outline"
            disabled={saving}
            onClick={onClose}
            className="h-10 rounded-full px-5 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            disabled={saving || !records.length}
            onClick={save}
            className="h-10 rounded-full px-5 bg-brand hover:bg-brand/90 text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            {saving ? "Saving…" : `Save ${records.length} ${records.length === 1 ? "change" : "changes"}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
