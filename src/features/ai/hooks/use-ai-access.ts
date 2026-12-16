"use client";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";

export function useAiAccess() {
  const { currentUser: user, currentTenantId: tenant } = useAppStore();
  const delegated = !!tenant && !!user?.id && (user.role === "teacher" || user.role === "staff");
  const access = useQuery({
    queryKey: ["ai-access", tenant, user?.id, user?.role],
    enabled: delegated,
    retry: false,
    refetchInterval: 30000,
    refetchOnWindowFocus: "always",
    gcTime: 0,
    queryFn: async ({ signal }) => {
      const response = await apiFetch("/api/ai-chat/access", { signal });
      return response.ok && (await response.json()).allowed === true;
    },
  });
  return {
    allowed: !!tenant && (user?.role === "admin" || (delegated && access.isSuccess && access.data === true)),
    loading: delegated && access.isPending,
  };
}
