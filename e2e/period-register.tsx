import { AttendanceSettingsCard } from "../src/features/platform/admin/school-settings/attendance-settings-card";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AttendanceRegisterView } from "../src/features/attendance/admin/attendance/AttendanceRegisterView";

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient()}>
    {location.pathname === "/settings" ? (
      <AttendanceSettingsCard />
    ) : (
      <AttendanceRegisterView
        basePath="/attendance"
        periodMode={location.pathname !== "/daily"}
        initialTab="register"
        routeClassSlug="7-a"
        routeMonth="2026-04"
        sessionStartDate="2026-04-01"
        sessionEndDate="2027-03-31"
        onBackToAttendance={() => {}}
      />
    )}
  </QueryClientProvider>,
);
