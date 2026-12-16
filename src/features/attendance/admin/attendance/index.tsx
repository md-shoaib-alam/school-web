"use client";

import { Suspense } from "react";
import { DailyMarkingView } from "./DailyMarkingView";

export function AdminAttendance() {
  return (
    <Suspense fallback={null}>
      <DailyMarkingView />
    </Suspense>
  );
}
