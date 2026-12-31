"use client";

import { useRouter } from "next/navigation";
import { useOpenUIDashboardMode } from "@/hooks/use-preference";

import { SubscriptionAlert } from "./components/SubscriptionAlert";
import { OverviewKpis } from "./components/OverviewKpis";
import dynamic from "next/dynamic";
import { ScreenSkeleton } from "@/components/ui/full-page-skeleton";
import { MonthlyTrendSkeleton } from "./components/MonthlyTrendSkeleton";

const OpenUIDashboardPanel = dynamic(() => import("./components/OpenUIDashboardPanel").then(m => m.OpenUIDashboardPanel), { loading: () => <ScreenSkeleton /> });
const DashboardCharts = dynamic(() => import("./DashboardCharts"), { loading: MonthlyTrendSkeleton });

interface ComprehensiveDashboardProps {
  isLoading: boolean;
  dashboardData: any;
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
          <OverviewKpis isLoading={isLoading} dashboardData={dashboardData} />

          <DashboardCharts dashboardData={dashboardData} isLoading={isLoading} />
        </>
      )}
    </div>
  );
}
