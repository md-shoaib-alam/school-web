import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";

export function useRoleNotices<T extends { targetRole: string }>() {
  const user = useAppStore(state => state.currentUser);
  return useQuery({
    queryKey: ["notices", "inbox", user?.tenantId, user?.id, user?.role],
    enabled: !!user,
    staleTime: 30_000,
    queryFn: async ({ signal }): Promise<T[]> => {
      const response = await apiFetch("/api/notices", { signal });
      if (!response.ok) throw new Error("Failed to fetch notices");
      const items: T[] = await response.json();
      if (!Array.isArray(items)) throw new Error("Invalid notices response");
      return items.filter(item => item.targetRole === "all" || item.targetRole === user?.role);
    },
  });
}
