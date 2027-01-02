import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";

const parameters = { students: "studentId", teachers: "teacherId", staff: "staffId" };

export function useProfileDocuments<T>(
  kind: keyof typeof parameters,
  id: string | null | undefined,
  enabled: boolean,
) {
  const client = useQueryClient();
  const user = useAppStore(state => state.currentUser);
  const queryKey = ["profile-documents", user?.tenantId, user?.id, kind, id];
  const { data: docs = [], isLoading: docsLoading, error } = useQuery({
    queryKey,
    enabled: enabled && !!id && !!user,
    staleTime: 60_000,
    gcTime: 2 * 60_000,
    queryFn: async ({ signal }): Promise<T[]> => {
      const params = new URLSearchParams({ [parameters[kind]]: id! });
      const res = await apiFetch(`/api/${kind}/documents?${params}`, { signal });
      if (!res.ok) throw new Error("Failed to load documents");
      return (await res.json()).documents ?? [];
    },
  });
  useEffect(() => {
    if (error) toast.error("Failed to load documents");
  }, [error]);
  const loadDocs = () => client.invalidateQueries({ queryKey, exact: true });
  return { docs, docsLoading, loadDocs };
}
