'use client';

import { useAppStore } from '@/store/use-app-store';
import { LoginScreen } from '@/features/identity/shared/login';
import { AppLayout } from '@/components/layout/app-layout';
import { maintenanceQuery } from '@/lib/maintenance-query';
import { MaintenanceScreen } from '@/features/errors/shared/error/maintenance';
import { FullPageSkeleton, ScreenSkeleton } from '@/components/ui/full-page-skeleton';
import { AccountSwitchOverlay } from '@/components/shared/account-switch-overlay';

import { useHydrated } from "@/hooks/use-hydrated";
import { Suspense, useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { prepareDashboard } from "@/lib/dashboard-entry";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isLoggedIn = useAppStore(store => store.isLoggedIn);
  const currentUser = useAppStore(store => store.currentUser);
  const hydrated = useHydrated();
  useLayoutEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    delete root.dataset.switching;
    for (const key of ["initials", "name", "role", "school"]) root.style.removeProperty("--switch-" + key);
  }, [hydrated]);
  const { data: settings, isLoading: maintenanceLoading } = useQuery({
    ...maintenanceQuery(currentUser?.id),
    enabled: Boolean(isLoggedIn && currentUser && currentUser.role !== "super_admin"),
  });
  const pathname = usePathname();
  const queries = useQueryClient();
  // Direct visits and account switches can load the role's code and data
  // during the maintenance check, just like a fresh login.
  useEffect(() => {
    if (hydrated && maintenanceLoading && currentUser && pathname.endsWith("/dashboard")) {
      prepareDashboard(queries, currentUser);
    }
  }, [hydrated, maintenanceLoading, currentUser, pathname, queries]);
  const maintenanceActive = settings?.find(item => item.key === "maintenance_mode")?.value === "true";
  const maintenanceMessage = settings?.find(item => item.key === "maintenance_message")?.value ?? "";
  const isSuperAdmin = currentUser?.role === "super_admin";
  // The shell is on screen and the maintenance check is done: what the switch overlay waits for.
  const ready = hydrated && isLoggedIn && (isSuperAdmin || !maintenanceLoading);

  const shell = !hydrated
    ? <FullPageSkeleton />
    : !isLoggedIn
      ? <LoginScreen redirectAfterLogin />
      : !ready
        ? <FullPageSkeleton />
        : !isSuperAdmin && maintenanceActive
          ? <MaintenanceScreen message={maintenanceMessage} />
          : <AppLayout><Suspense fallback={<ScreenSkeleton />}>{children}</Suspense></AppLayout>;

  return (
    <>
      {shell}
      {(!hydrated || isLoggedIn) && <AccountSwitchOverlay ready={ready} boot={!hydrated} />}
    </>
  );
}
