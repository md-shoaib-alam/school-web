import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { AppUser } from "@/store/use-app-store";

export function studentDetailQuery(id: string, user: AppUser | null) {
  return queryOptions({
    queryKey: ["student-detail", id, user?.tenantId, user?.id],
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    queryFn: async () => {
      const res = await apiFetch(`/api/students/${encodeURIComponent(id)}`);
      if (!res.ok) throw new Error("Failed to load student details");
      return res.json();
    },
  });
}
