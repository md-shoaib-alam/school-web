import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";
import type { StudentInfo } from "@/types";

export function useMyStudentProfile() {
  const user = useAppStore(state => state.currentUser);
  return useQuery({
    queryKey: ["students", "me", user?.tenantId, user?.id],
    enabled: user?.role === "student",
    queryFn: async ({ signal }): Promise<StudentInfo> => {
      const response = await apiFetch("/api/students/me", { signal });
      if (!response.ok) throw new Error("Failed to load student profile");
      return response.json();
    },
  });
}
