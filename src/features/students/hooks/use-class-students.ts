import { useQuery } from "@tanstack/react-query";
import { fetchAllStudents } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";

// Class pickers share one active roster. An empty class must never request the whole school.
export function useClassStudents(classId: string | null | undefined, enabled = true) {
  const user = useAppStore(store => store.currentUser);
  return useQuery({
    queryKey: ["students", "class-options", user?.tenantId, user?.id, classId],
    enabled: enabled && !!user && !!classId && classId !== "all",
    queryFn: ({ signal }) => {
      if (!classId || classId === "all") return [];
      return fetchAllStudents({ classId, status: "active" }, signal);
    },
    staleTime: 60_000,
    gcTime: 5 * 60_000,
  });
}
