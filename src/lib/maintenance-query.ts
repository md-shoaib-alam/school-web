import { withDeadline } from "./with-deadline";
import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export function maintenanceQuery(userId?: string) {
  return queryOptions({
    queryKey: ["platform-settings", "maintenance", userId],
    retry: false,
    networkMode: "always",
    // Reuse the check started during the homepage redirect.
    staleTime: 5_000,
    queryFn: async ({ signal }): Promise<{ key: string; value: string }[]> => withDeadline(4000, async requestSignal => {
      const res = await apiFetch("/api/platform-settings", { signal: requestSignal });
      const items = res.ok ? await res.json() : [];
      return Array.isArray(items) ? items : [];
    }, signal),
  });
}
