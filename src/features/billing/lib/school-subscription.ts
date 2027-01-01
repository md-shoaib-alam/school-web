import { SCHOOL_PLANS } from "./billing-constants";

export function schoolPlanName(plan?: string | null) {
  const id = plan?.trim().toLowerCase();
  if (!id) return "Unassigned";
  return SCHOOL_PLANS.find(p => p.id === id)?.name ??
    id.replace(/[-_]/g, " ").replace(/\b\w/g, c => c.toUpperCase()).replace(/ Plan$/, "") + " Plan";
}

export function licenseStatus(status: string, endDate?: string | null, today = new Date().toISOString().slice(0, 10)) {
  return (status === "active" || status === "trial") && endDate && endDate.slice(0, 10) < today
    ? "expired" : status;
}

export function studentUsage({ studentCount = 0, maxStudents }: { studentCount?: number; maxStudents?: number | null }) {
  const percentage = maxStudents && maxStudents > 0 ? Math.round(studentCount * 100 / maxStudents) : null;
  return {
    label: studentCount.toLocaleString() + " / " + (maxStudents?.toLocaleString() ?? "—"),
    percent: percentage === null ? "—" : percentage + "%",
    width: Math.min(100, percentage ?? 0),
  };
}
