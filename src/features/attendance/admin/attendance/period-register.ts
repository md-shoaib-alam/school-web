import type { AttendanceRecordItem, StudentRow } from "./ClassRegisterView";

export type Mark = "present" | "late" | "absent" | "leave";
type Result = Mark | "halfDay" | "pending";
export const labels: Record<Result, string> = {
  present: "Present", absent: "Absent", late: "Late", leave: "Leave", halfDay: "Half day", pending: "Pending",
};
export type Lesson = {
  periodNumber: number;
  subjectName?: string | null;
  teacherName?: string | null;
  startTime?: string | null;
  endTime?: string | null;
};
export type RegisterDay = {
  date: string;
  lessons: Lesson[];
  presentPercent: number;
  halfDayPercent: number;
  marked: boolean;
  entries: Record<string, { statuses: (Mark | null)[]; status: Result; approvedLeave: boolean }>;
};
export type Totals = { attended: number; absent: number; late: number; leave: number; pending: number };
const empty = (): Totals => ({ attended: 0, absent: 0, late: 0, leave: 0, pending: 0 });
export const subjectName = (lesson: Lesson) => lesson.subjectName || "Unspecified";
export const rate = (t: Totals) => {
  const marked = t.attended + t.absent;
  return marked ? `${Number((100 * t.attended / marked).toFixed(1))}%` : "—";
};

function count(t: Totals, mark: Mark | null) {
  if (!mark) t.pending++;
  else if (mark === "absent" || mark === "leave") t[mark]++;
  else {
    t.attended++;
    if (mark === "late") t.late++;
  }
}

export function buildRegister(students: StudentRow[], days: RegisterDay[], daily: AttendanceRecordItem[],
  period: string, subject: string) {
  const previous = new Map(daily.map(record => [record.studentId + ":" + record.date, record.status]));
  const subjects = new Map<string, Totals>();
  const total = empty();
  const columns = days.map(day => ({ ...day, selected: day.lessons.filter(lesson =>
    (!period || String(lesson.periodNumber) === period) && (!subject || subjectName(lesson) === subject)) }))
    .filter(day => day.selected.length || (!period && !subject && !day.lessons.length));
  const rows = students.map(student => {
    const totals = empty();
    const cells = columns.map(day => {
      const entry = day.entries[student.id];
      const old = !entry ? previous.get(student.id + ":" + day.date) : undefined;
      const counts = empty();
      const status: Result = old ?? entry?.status ?? "pending";
      if (!old) for (const lesson of day.selected) {
        const name = subjectName(lesson);
        const mark = entry?.approvedLeave ? "leave" : entry?.statuses[lesson.periodNumber - 1] ?? null;
        if (!subjects.has(name)) subjects.set(name, empty());
        for (const bucket of [totals, counts, total, subjects.get(name)!]) count(bucket, mark);
      }
      const marked = counts.attended + counts.absent;
      const fraction = marked ? `${counts.attended}/${marked}` : counts.leave ? "Leave" : "—";
      const text = old ? labels[old] : fraction + (counts.pending ? " ·" : "");
      return { day, counts, status, text, old, entry };
    });
    return { student, cells, totals };
  });
  return { columns, rows, total, subjects: [...subjects.entries()].sort(([a], [b]) => a.localeCompare(b)) };
}
export type Register = ReturnType<typeof buildRegister>;
