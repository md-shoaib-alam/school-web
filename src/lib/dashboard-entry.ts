import type { QueryClient } from "@tanstack/react-query";
import { useAppStore, type AppUser } from "@/store/use-app-store";
import { maintenanceQuery } from "./maintenance-query";
import { adminDashboardQuery } from "./admin-dashboard-query";

const dashboards = {
  admin: () => import("@/features/dashboard/admin/dashboard"),
  teacher: () => import("@/features/dashboard/teacher/dashboard"),
  student: () => import("@/features/dashboard/student/dashboard"),
  parent: () => import("@/features/dashboard/parent/dashboard"),
  staff: () => import("@/features/dashboard/staff/dashboard"),
  super_admin: () => import("@/features/dashboard/super-admin/dashboard"),
};

interface DashboardEntry {
  maintenance?: { key: string; value: string }[];
  dashboard?: { totalStudents: number };
}

// Start only the signed-in role's work alongside navigation. The mounted
// dashboard shares the same in-flight query and handles any load error.
export function prepareDashboard(queries: QueryClient, user: AppUser, entry?: DashboardEntry) {
  void dashboards[user.role]?.().catch(() => {});
  if (user.role === "super_admin") return;
  const settings = maintenanceQuery(user.id);
  if (Array.isArray(entry?.maintenance)) {
    queries.setQueryData(settings.queryKey, entry.maintenance);
  } else {
    void queries.prefetchQuery(settings);
  }
  if (queries.getQueryData(settings.queryKey)?.some(item => item.key === "maintenance_mode" && item.value === "true")) return;
  if (user.role === "admin" || user.role === "teacher") {
    try {
      if (localStorage.getItem("schoolsaas_dashboard_layout_preference") === "minimal") return;
    } catch { /* Same comprehensive default as useDashboardLayout. */ }
  }
  if (user.role === "admin" && user.tenantId) {
    const query = adminDashboardQuery(user.tenantId, user.id);
    if (typeof entry?.dashboard?.totalStudents === "number") {
      queries.setQueryData(query.queryKey, entry.dashboard);
    } else {
      void queries.prefetchQuery(query);
    }
  }
  if (user.role === "student" || user.role === "teacher" || user.role === "parent") {
    void import("./graphql/hooks/dashboard.hooks").then(({ prefetchDashboard }) => {
      if (useAppStore.getState().currentUser === user) prefetchDashboard(queries, user);
    }).catch(() => {});
  }
}
