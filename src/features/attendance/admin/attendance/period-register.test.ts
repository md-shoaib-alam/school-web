import { expect, test } from "bun:test";
import { buildRegister, periodCalendar, rate, summaryCounts, type RegisterDay } from "./period-register";

const students = [{ id: "s", name: "Student", rollNumber: 2 }];
const day: RegisterDay = {
  date: "2026-04-01",
  marked: true,
  lessons: ["Math", "Art", "Math"].map((subjectName, i) => ({ subjectName, periodNumber: i + 1 })),
  entries: { s: { statuses: ["late", "absent", null], approvedLeave: false } },
};

test("a subject occurring twice keeps pending separate from absence", () => {
  const report = buildRegister(students, [day], "", "Math");
  expect(report.rows[0].cells[0].text).toBe("1/1 ·");
  expect(summaryCounts(report.total)).toEqual([2, 0, 0, 1, 0, 1]);
  expect(rate(report.total)).toBe("100%");
  expect(report.subject).toBe("Math");
  const art = buildRegister(students, [day], "", "Art").rows[0].cells[0];
  expect(art).toMatchObject({ text: "A", displayStatus: "absent" });
  expect(buildRegister(students, [day], "1", "Math").rows[0].cells[0].text).toBe("L");
  expect(buildRegister(students, [day], "2", "Math").columns).toHaveLength(0);
});

test("approved leave overrides marks and does not lower a subject's rate", () => {
  const leave = { ...day, entries: { s: { ...day.entries.s, approvedLeave: true } } };
  const report = buildRegister(students, [leave], "1", "Math");
  expect(report.rows[0].cells[0].text).toBe("LV");
  expect(summaryCounts(report.total)).toEqual([1, 0, 0, 0, 1, 0]);
  expect(rate(report.total)).toBe("—");
});

test("a historical daily date never becomes a set of unmarked periods", () => {
  const daily = [{ studentId: "s", date: day.date, status: "present" as const }];
  const schedule = [{ ...day, marked: false, entries: {} }];
  expect(periodCalendar(schedule, daily)).toHaveLength(0);
  expect(periodCalendar([day], daily)).toHaveLength(1);
});

test("no selection never combines different subjects", () => {
  const report = buildRegister(students, [day], "", "");
  expect(report.columns).toHaveLength(0);
  expect(summaryCounts(report.total)).toEqual([0, 0, 0, 0, 0, 0]);
});
