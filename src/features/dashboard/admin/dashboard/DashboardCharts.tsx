"use client";

import * as recharts from "recharts";
import { MonthlyTrend } from "./components/MonthlyTrend";
import { ClassDistribution } from "./components/ClassDistribution";
import { FeePieDistribution } from "./components/FeePieDistribution";

export default function DashboardCharts({ dashboardData, isLoading }: { dashboardData: any; isLoading: boolean }) {
  return (
    <>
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
  );
}
