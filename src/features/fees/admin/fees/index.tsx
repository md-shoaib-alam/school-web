"use client";

import { Eye } from "lucide-react";
import { useModulePermissions } from "@/features/identity/hooks/use-permissions";
import { FeeActionSlot, FeeSectionTabs } from "./FeeSectionTabs";
import { lazy, Suspense, useDeferredValue, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useAppStore } from "@/store/use-app-store";
import { feeGroup, resolveFeeTab, type FeeScreen } from "./navigation";
import { Skeleton } from "@/components/ui/skeleton";

const SchoolOperations = lazy(() => import("./operations/SchoolOperations"));
const SetFeesTab = lazy(() => import("./structures/SetFeesTab").then((m) => ({ default: m.SetFeesTab })));
const FeeCategoriesTab = lazy(() =>
  import("./structures/FeeCategoriesTab").then((m) => ({ default: m.FeeCategoriesTab })),
);
const ConcessionsTab = lazy(() =>
  import("./structures/ConcessionsTab").then((m) => ({ default: m.ConcessionsTab })),
);
const MakePaymentTab = lazy(() =>
  import("./payment/MakePaymentTab").then((m) => ({ default: m.MakePaymentTab })),
);
const CheckReceiptTab = lazy(() =>
  import("./receipts/CheckReceiptTab").then((m) => ({ default: m.CheckReceiptTab })),
);
const CheckPaymentsTab = lazy(() =>
  import("./payment/CheckPaymentsTab").then((m) => ({ default: m.CheckPaymentsTab })),
);
const TransportFeeTab = lazy(() =>
  import("./transport/TransportFeeTab").then((m) => ({ default: m.TransportFeeTab })),
);

function TabLoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-10 w-44 rounded-md" />
        <Skeleton className="h-10 w-44 rounded-md" />
      </div>
      <Skeleton className="h-[400px] w-full rounded-xl" />
    </div>
  );
}

const operations = {
  "daily-cash": "cash",
  refunds: "refunds",
  "payment-settings": "collection",
  "transport-billing": "transport",
  "transport-rides": "rides",
} as const;

export function AdminFees({ screen: initialScreen }: { screen: string }) {
  const { canCreate, canEdit, canDelete } = useModulePermissions("fees");
  const role = useAppStore((state) => state.currentUser?.role);
  const pathname = usePathname();
  const tab = useSearchParams().get("tab");
  const pathScreen = pathname.split("/").filter(Boolean).at(-1);
  const group = feeGroup(initialScreen);
  const base = group && pathScreen && feeGroup(pathScreen) === group ? pathScreen : initialScreen;
  const selected = resolveFeeTab(base, tab, role === "admin" || role === "super_admin");
  // Keep the current panel visible while the next lazy module loads.
  const screen = useDeferredValue(selected);
  const screenGroup = feeGroup(screen);
  const setup = screenGroup?.[0].id === "fees";
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const operation = Object.hasOwn(operations, screen) ? (screen as keyof typeof operations) : null;

  return (
    <div className={setup ? "space-y-4" : "space-y-4 sm:space-y-6"}>
      {/* Read-only banner */}
      {!canCreate && !canEdit && !canDelete && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/30 px-3 py-2">
          <Eye className="size-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">
            Read-only mode: you have view permission only for this module.
          </span>
        </div>
      )}

      {screenGroup && (
        <FeeSectionTabs
          active={screen as FeeScreen}
          belowHeader={false}
          right={
            setup ? (
              <div
                ref={setSlot}
                className={screen === "fee-concessions" ? "mt-2 sm:mt-0" : "hidden sm:block"}
              />
            ) : undefined
          }
        />
      )}
      <FeeActionSlot.Provider value={slot}>
        <Suspense fallback={<TabLoadingSkeleton />}>
          {operation && (
            <SchoolOperations key={operation} view={operations[operation]} />
          )}
          {screen === "fees" && <SetFeesTab canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} />}
          {screen === "fee-categories" && (
            <FeeCategoriesTab canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} />
          )}
          {screen === "fee-concessions" && (
            <ConcessionsTab canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} />
          )}
          {(screen === "make-payment" || screen === "fee-status") && <MakePaymentTab canCreate={canCreate} />}
          {screen === "check-receipt" && <CheckReceiptTab canEdit={canEdit} canDelete={canDelete} />}
          {screen === "check-payments" && <CheckPaymentsTab />}
          {(screen === "transport-fee" || screen === "transport-students") && (
            <TransportFeeTab showStudents={screen === "transport-students"} />
          )}
        </Suspense>
      </FeeActionSlot.Provider>
    </div>
  );
}
