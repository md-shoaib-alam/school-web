import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export type AttendanceSettings = {
  mode: "daily" | "period";
  teacherClassScope: "assigned" | "all";
  presentPercent: number;
  halfDayPercent: number;
};

export async function requestAttendanceSettings(settings?: AttendanceSettings, signal?: AbortSignal): Promise<AttendanceSettings> {
  const init: RequestInit = settings
    ? { method: "PUT", body: JSON.stringify(settings) }
    : { cache: "no-store", signal };
  let response = await apiFetch("/api/attendance/settings", init);
  // Older API replicas only expose the period-attendance path.
  if (response.status === 404) response = await apiFetch("/api/period-attendance/settings", init);
  if (!response.ok) {
    if (response.status === 403) throw new Error("You don’t have permission to access these settings.");
    if (response.status === 401) throw new Error("Your session expired. Sign in again.");
    if (response.status === 404) throw new Error("The attendance settings service is unavailable.");
    throw new Error(`The server could not ${settings ? "save" : "load"} attendance settings (${response.status}).`);
  }
  const data = await response.json();
  if (!["daily", "period"].includes(data?.mode) || !["assigned", "all"].includes(data.teacherClassScope)) {
    throw new Error("The school returned incomplete attendance settings.");
  }
  return { mode: data.mode, teacherClassScope: data.teacherClassScope,
    presentPercent: data.presentPercent ?? 75, halfDayPercent: data.halfDayPercent ?? 50 };
}

export function useAttendanceSettings(tenantId: string | null) {
  return useQuery({
    queryKey: ["attendance-settings", tenantId],
    queryFn: ({ signal }) => requestAttendanceSettings(undefined, signal),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 2,
  });
}
