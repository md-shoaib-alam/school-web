import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export function maintenanceQuery(userId?: string) {
  return queryOptions({
    queryKey: ["platform-settings", "maintenance", userId],
    retry: false,
    // Reuse the check started during the homepage redirect.
    staleTime: 5_000,
    queryFn: async ({ signal }): Promise<{ key: string; value: string }[]> => {
      const res = await apiFetch("/api/platform-settings", { signal });
      const items = res.ok ? await res.json() : [];
      return Array.isArray(items) ? items : [];
    },
  });
}
