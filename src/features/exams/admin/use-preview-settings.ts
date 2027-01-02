import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";

export function usePreviewSettings(enabled = true) {
  const tenantId = useAppStore(state => state.currentTenantId);
  return useQuery({
    queryKey: ["tenant-settings", tenantId],
    enabled: enabled && !!tenantId,
    staleTime: 60_000,
    queryFn: ({ signal }) => api.get<Record<string, unknown>>("/tenant-settings", { signal }),
  });
}
