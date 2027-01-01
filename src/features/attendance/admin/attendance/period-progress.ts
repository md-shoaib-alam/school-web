type Summary = { lessonCount: number; completed: number; marked: number; expected: number; markedBy?: string };

export function periodProgress(off: boolean, summary?: Summary) {
  if (off) return { status: "off-day" as const };
  if (!summary || !Number.isFinite(summary.lessonCount)) {
    return { status: "pending" as const, progress: "Schedule unavailable" };
  }
  const { lessonCount, completed, marked, expected, markedBy } = summary;
  if (!lessonCount) return { status: "pending" as const, progress: "No lessons scheduled" };
  return {
    status: !marked ? "pending" as const : completed === lessonCount ? "marked" as const : "partial" as const,
    progress: `${completed}/${lessonCount} periods · ${marked}/${expected} marks`,
    rate: expected ? Math.floor(marked * 100 / expected) : undefined,
    markedBy,
  };
}
