import { Coffee, Utensils } from "lucide-react";
import { SUBJECT_COLORS, SUBJECT_DOT_COLORS } from "./constants";

function getSubjectColorIndex(
  uniqueSubjects: string[],
  subject: string,
): number {
  const idx = uniqueSubjects.indexOf(subject);
  return idx >= 0 ? idx : 0;
}

export function getCurrentDayIndex(days: string[]): number {
  const jsDay = new Date().getDay(); // 0 = Sunday, 1 = Monday ...
  const dayMap: Record<number, string> = {
    0: "sunday",
    1: "monday",
    2: "tuesday",
    3: "wednesday",
    4: "thursday",
    5: "friday",
    6: "saturday",
  };
  const todayKey = dayMap[jsDay];
  const idx = days.findIndex((d) => d.toLowerCase() === todayKey);
  return idx >= 0 ? idx : 0;
}

export function isCurrentPeriod(start: string, end: string): boolean {
  const now = new Date();
  const [startH, startM] = start.split(":").map(Number);
  const [endH, endM] = end.split(":").map(Number);
  const startMin = startH * 60 + (startM ?? 0);
  const endMin = endH * 60 + (endM ?? 0);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  return nowMin >= startMin && nowMin < endMin;
}

export function formatTime(time: string): string {
  const [h, m] = time.split(":");
  const hour = parseInt(h ?? "0", 10);
  const min = m ?? "00";
  const ampm = hour >= 12 ? "pm" : "am";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${min} ${ampm}`;
}

export function getSubjectBadgeClass(
  subject: string,
  uniqueSubjects: string[],
): string {
  const idx = getSubjectColorIndex(uniqueSubjects, subject);
  return SUBJECT_COLORS[idx % SUBJECT_COLORS.length];
}

export function getSubjectDotClass(
  subject: string,
  uniqueSubjects: string[],
): string {
  const idx = getSubjectColorIndex(uniqueSubjects, subject);
  return SUBJECT_DOT_COLORS[idx % SUBJECT_DOT_COLORS.length];
}

export function isBreakSlot(slot: {
  label?: string;
  subjectName?: string;
  subjectId?: string;
  teacherId?: string;
}): boolean {
  const text = `${slot.label || ""} ${slot.subjectName || ""}`.toLowerCase().trim();
  const isBreakKeyword =
    text.includes("break") ||
    text.includes("lunch") ||
    text.includes("recess") ||
    text.includes("snack") ||
    text.includes("interval") ||
    text.includes("tea") ||
    text.includes("coffee");
  if (isBreakKeyword) return true;
  // A slot with a teacher assigned (like "Regular Class") is a class period, not a meal break.
  if (slot.teacherId) return false;
  if (slot.subjectId || slot.subjectName) return false;
  if (slot.label && slot.label.trim().length > 0 && !/\bclass\b/i.test(slot.label)) return true;
  return !slot.subjectId && !slot.teacherId && !slot.subjectName;
}

export function getBreakIcon(slot: { label?: string; subjectName?: string }) {
  const text = `${slot.label || ""} ${slot.subjectName || ""}`.toLowerCase();
  if (text.includes("tea") || text.includes("coffee")) {
    return Coffee;
  }
  return Utensils;
}
