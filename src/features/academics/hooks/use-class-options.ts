import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";
import type { ClassInfo } from "@/types";

export function useClassOptions<T = ClassInfo>(enabled = true) {
  const user = useAppStore(state => state.currentUser);
  return useQuery({
    queryKey: ["classes", user?.tenantId, "min", user?.id],
    enabled: enabled && !!user,
    queryFn: async ({ signal }): Promise<T[]> => {
      const response = await apiFetch("/api/classes?mode=min", { signal });
      if (!response.ok) throw new Error("Failed to load classes");
      const data = await response.json();
      return Array.isArray(data) ? data : data.items ?? [];
    },
  });
}
