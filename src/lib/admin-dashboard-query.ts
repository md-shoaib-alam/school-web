import { queryOptions } from "@tanstack/react-query";
import { api } from "./api";
import { withDeadline } from "./with-deadline";

export function adminDashboardQuery(tenantId: string | null | undefined, userId: string | undefined) {
  return queryOptions({
    queryKey: ["admin-dashboard", tenantId, userId],
    queryFn: () => withDeadline(10000, signal => api.get("/dashboard", { signal })),
    staleTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: attempt => Math.min(1000 * 2 ** attempt, 10000),
  });
}
