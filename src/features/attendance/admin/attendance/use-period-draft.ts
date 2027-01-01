import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { subjectName, type Mark, type RegisterDay } from "./period-register";
import type { PeriodEdit } from "./PeriodMarkDialog";

type Change = { studentId: string; status: Mark };
type Pending = {
  subject: string;
  date: string;
  periodNumber: number;
  timetableId: string;
  lessonVersion: string;
  records: Change[];
};

export function usePeriodDraft(classId: string, days: RegisterDay[]) {
  const client = useQueryClient();
  const [pending, setPending] = useState<Pending[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dirty = pending.length > 0;
  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const preview = useMemo(
    () =>
      days.map((day) => {
        const edits = pending.filter((item) => item.date === day.date);
        if (!edits.length) return day;
        const entries = { ...day.entries };
        for (const edit of edits) {
          if (
            !day.lessons.some(
              (l) => l.periodNumber === edit.periodNumber && l.lessonVersion === edit.lessonVersion,
            )
          )
            continue;
          for (const { studentId, status } of edit.records) {
            const entry = entries[studentId];
            const statuses = entry ? [...entry.statuses] : Array(day.lessons.length).fill(null);
            statuses[edit.periodNumber - 1] = status;
            entries[studentId] = { statuses, approvedLeave: entry?.approvedLeave ?? false };
          }
        }
        return { ...day, entries };
      }),
    [days, pending],
  );

  function apply({ day, lesson }: PeriodEdit, edits: Change[]) {
    const { periodNumber, timetableId, lessonVersion } = lesson;
    const subject = subjectName(lesson);
    if (!timetableId || !lessonVersion || saving || (dirty && pending[0].subject !== subject)) return;
    const original = days.find((d) => d.date === day.date);
    const previous = pending.find((item) => item.date === day.date && item.periodNumber === periodNumber);
    const changes = new Map(previous?.records.map((r) => [r.studentId, r.status]));
    for (const { studentId, status } of edits) {
      if (original?.entries[studentId]?.statuses[periodNumber - 1] === status) changes.delete(studentId);
      else changes.set(studentId, status);
    }
    const next = pending.filter((item) => item !== previous);
    if (changes.size)
      next.push({
        subject,
        date: day.date,
        periodNumber,
        timetableId,
        lessonVersion,
        records: Array.from(changes, ([studentId, status]) => ({ studentId, status })),
      });
    setPending(next);
    setError("");
  }

  async function save() {
    if (!dirty || saving) return;
    setSaving(true);
    setError("");
    try {
      const subject = pending[0].subject;
      const lessons = pending.map((item) => {
        const { date, periodNumber, timetableId, lessonVersion, records } = item;
        const day = days.find((d) => d.date === date);
        if (
          !day ||
          !day.lessons.some(
            (l) =>
              l.periodNumber === periodNumber && l.lessonVersion === lessonVersion && subjectName(l) === subject,
          ) ||
          records.some((r) => day.entries[r.studentId]?.approvedLeave)
        )
          throw new Error("Attendance changed. Discard and review the affected lessons.");
        return { classId, date, periodNumber, timetableId, lessonVersion, records };
      });
      const res = await apiFetch("/api/period-attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, lessons }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || !result?.success) {
        if (res.status === 409) void client.invalidateQueries({ queryKey: ["attendance-register-bundle"] });
        throw new Error(result?.error || "Could not save attendance. Please retry.");
      }
      await Promise.all(
        [
          "attendance-register-bundle",
          "attendance-slots",
          "teacher-attendance",
          "attendance-status",
          "attendance-day-summary",
          "attendance-classes",
        ].map((key) => client.invalidateQueries({ queryKey: [key] })),
      );
      setPending([]);
      toast.success(subject + " attendance saved");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not confirm the save. Please retry.");
    } finally {
      setSaving(false);
    }
  }
  return {
    preview,
    pending,
    dirty,
    saving,
    error,
    apply,
    save,
    discard: () => {
      setPending([]);
      setError("");
    },
  };
}
