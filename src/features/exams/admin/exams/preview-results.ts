import { apiFetch } from "@/lib/api";

type Mark = { examId: string; studentId: string; marksObtained: number | string; status: "pass" | "fail" | "pending" };

export async function previewResults(examIds: string[], signal: AbortSignal) {
  const ids = [...new Set(examIds)];
  const byExam = new Map<string, Map<string, Mark>>();
  for (let start = 0; start < ids.length; start += 40) {
    const params = new URLSearchParams({ examIds: ids.slice(start, start + 40).join(",") });
    const response = await apiFetch(`/api/exams/results?${params}`, { signal });
    if (!response.ok) throw new Error("Unable to load exam results");
    const { results }: { results: Mark[] } = await response.json();
    for (const mark of results) {
      let rows = byExam.get(mark.examId);
      if (!rows) {
        rows = new Map();
        byExam.set(mark.examId, rows);
      }
      rows.set(mark.studentId, mark);
    }
  }
  return byExam;
}
