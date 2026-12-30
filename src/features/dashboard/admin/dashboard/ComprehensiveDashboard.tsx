"use client";

import { useRouter } from "next/navigation";
import { useOpenUIDashboardMode } from "@/hooks/use-preference";

import { SubscriptionAlert } from "./components/SubscriptionAlert";
import { OpenUIOverviewKpis } from "./components/OpenUIOverviewKpis";
import { MonthlyTrend } from "./components/MonthlyTrend";
import { ClassDistribution } from "./components/ClassDistribution";
import { FeePieDistribution } from "./components/FeePieDistribution";
import { OpenUIDashboardPanel } from "./components/OpenUIDashboardPanel";

interface ComprehensiveDashboardProps {
  isLoading: boolean;
  dashboardData: any;
  recharts: any;
  isExpired: boolean;
  isExpiringSoon: boolean;
  daysRemaining: number | null;
  tenantId: string | null;
  currentTenantSlug: string | null;
  currentTenantName: string | null;
  currentTenantLogo: string | null;
  currentUser: any;
}

export function ComprehensiveDashboard({
  isLoading,
  dashboardData,
  recharts,
  isExpired,
  isExpiringSoon,
  daysRemaining,
  tenantId,
  currentTenantSlug,
  currentTenantName,
  currentTenantLogo,
  currentUser,
}: ComprehensiveDashboardProps) {
  const router = useRouter();
  const useOpenUI = useOpenUIDashboardMode() === "openui";

  return (
    <div className="space-y-6">
      <SubscriptionAlert 
        isExpired={isExpired}
        isExpiringSoon={isExpiringSoon}
        daysRemaining={daysRemaining}
        onRenew={() => router.push(`/${currentTenantSlug || tenantId}/school-subscription`)}
      />

      {useOpenUI ? (
        <OpenUIDashboardPanel />
      ) : (
        <>
          <OpenUIOverviewKpis isLoading={isLoading} dashboardData={dashboardData} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <MonthlyTrend
              kind="attendance"
              isLoading={isLoading}
              data={dashboardData?.monthlyAttendance ?? []}
              recharts={recharts}
            />

            <ClassDistribution 
              isLoading={isLoading}
              data={dashboardData?.classDistribution ?? []}
              recharts={recharts}
              maleStudents={dashboardData?.maleStudents}
              femaleStudents={dashboardData?.femaleStudents}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <FeePieDistribution 
              isLoading={isLoading}
              data={dashboardData?.feeByType ?? []}
              recharts={recharts}
            />

            <MonthlyTrend
              kind="fees"
              isLoading={isLoading}
              data={dashboardData?.monthlyRevenue ?? []}
              recharts={recharts}
            />
          </div>
        </>
      )}
    </div>
  );
}
