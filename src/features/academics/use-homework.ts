import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";
import type { AssignmentInfo, StudentInfo } from "@/types";

export interface StudentSubmission {
  id: string;
  status: string;
  submittedAt: string;
  assignmentId: string;
}

const emptyAssignments: AssignmentInfo[] = [];
const emptySubmissions: StudentSubmission[] = [];

export function useHomework(student?: StudentInfo) {
  const user = useAppStore(state => state.currentUser);
  const scope = [user?.tenantId, user?.id, student?.id, student?.classId];
  const assignments = useQuery({
    queryKey: ["homework", ...scope],
    enabled: !!student?.classId,
    staleTime: 30_000,
    queryFn: async ({ signal }): Promise<AssignmentInfo[]> => {
      const response = await apiFetch(`/api/homework?classId=${student?.classId}`, { signal });
      if (!response.ok) throw new Error("Failed to load homework");
      const items = await response.json();
      return Array.isArray(items) ? items : [];
    },
  });
  const submissions = useQuery({
    queryKey: ["submissions", ...scope],
    enabled: !!student?.id,
    staleTime: 30_000,
    queryFn: async ({ signal }): Promise<StudentSubmission[]> => {
      const response = await apiFetch(`/api/submissions?studentId=${student?.id}`, { signal });
      if (!response.ok) throw new Error("Failed to load submissions");
      return (await response.json()).data ?? [];
    },
  });
  return {
    homeworks: assignments.data ?? emptyAssignments,
    submissions: submissions.data ?? emptySubmissions,
    loading: assignments.isLoading || submissions.isLoading,
    refreshSubmissions: submissions.refetch,
  };
}
