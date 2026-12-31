import type { AttendanceRecordItem, StudentRow } from "./ClassRegisterView";

export type Mark = "present" | "late" | "absent" | "leave";
type Result = Mark | "mixed" | "pending";
export const labels: Record<Mark, string> = {
  present: "Present",
  absent: "Absent",
  late: "Late",
  leave: "Leave",
};
export type Lesson = {
  periodNumber: number;
  timetableId?: string;
  lessonVersion?: string;
  subjectName?: string | null;
  teacherName?: string | null;
  startTime?: string | null;
  endTime?: string | null;
};
export type RegisterDay = {
  date: string;
  lessons: Lesson[];
  marked: boolean;
  entries: Record<string, { statuses: (Mark | null)[]; approvedLeave: boolean }>;
};
export type Totals = { attended: number; absent: number; late: number; leave: number; pending: number };
const empty = (): Totals => ({ attended: 0, absent: 0, late: 0, leave: 0, pending: 0 });
export const subjectName = (lesson: Lesson) => lesson.subjectName || "Unspecified";
export const summaryHeaders = ["Total", "Present", "Absent", "Late", "Leave", "Unmarked"];
export function summaryCounts(t: Totals) {
  return [t.attended + t.absent + t.leave + t.pending, t.attended - t.late, t.absent, t.late, t.leave, t.pending];
}
export const codes = { present: "P", absent: "A", late: "L", leave: "LV", pending: "—" };
export const rate = (t: Totals) => {
  const marked = t.attended + t.absent;
  return marked ? `${Number(((100 * t.attended) / marked).toFixed(1))}%` : "—";
};

export function lessonMark(entry: RegisterDay["entries"][string] | undefined, lesson: Lesson) {
  return entry?.approvedLeave ? "leave" : (entry?.statuses[lesson.periodNumber - 1] ?? null);
}

function count(t: Totals, mark: Mark | null) {
  if (!mark) t.pending++;
  else if (mark === "absent" || mark === "leave") t[mark]++;
  else {
    t.attended++;
    if (mark === "late") t.late++;
  }
}

export function periodCalendar(days: RegisterDay[], daily: AttendanceRecordItem[]) {
  const dailyDates = new Set(daily.map((record) => record.date));
  return days
    .filter((day) => day.marked || !dailyDates.has(day.date))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function buildRegister(students: StudentRow[], days: RegisterDay[], period: string, subject: string) {
  const total = empty();
  const columns = days
    .map((day) => ({
      ...day,
      selected: day.lessons.filter(
        (lesson) => (!period || String(lesson.periodNumber) === period) && subjectName(lesson) === subject,
      ),
    }))
    .filter((day) => day.selected.length);
  const rows = students.map((student) => {
    const totals = empty();
    const cells = columns.map((day) => {
      const entry = day.entries[student.id];
      const counts = empty();
      for (const lesson of day.selected) {
        const mark = lessonMark(entry, lesson);
        for (const bucket of [totals, counts, total]) count(bucket, mark);
      }
      const base = { day, entry };
      if (day.selected.length === 1) {
        const mark = lessonMark(entry, day.selected[0]) ?? "pending";
        return { ...base, text: codes[mark], displayStatus: mark };
      }
      const marked = counts.attended + counts.absent;
      const fraction = marked ? `${counts.attended}/${marked}` : counts.leave ? "Leave" : "—";
      const text = fraction + (counts.pending ? " ·" : "");
      let displayStatus: Result;
      if (counts.pending) displayStatus = "pending";
      else if (!marked) displayStatus = "leave";
      else if (!counts.attended) displayStatus = "absent";
      else displayStatus = counts.absent ? "mixed" : "present";
      return { ...base, displayStatus, text };
    });
    return { student, cells, totals };
  });
  return { columns, rows, total, subject };
}
export type Register = ReturnType<typeof buildRegister>;
