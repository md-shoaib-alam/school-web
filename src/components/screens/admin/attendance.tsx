"use client";

import { Suspense } from "react";
import { DailyMarkingView } from "./attendance/DailyMarkingView";

export function AdminAttendance() {
  return (
    <Suspense fallback={null}>
      <DailyMarkingView />
    </Suspense>
  );
}
