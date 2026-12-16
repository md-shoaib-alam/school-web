'use client';

import { useAppStore } from '@/store/use-app-store';
import { LoginScreen } from '@/features/identity/shared/login';
import { AppLayout } from '@/components/layout/app-layout';
import { apiFetch } from '@/lib/api';
import { MaintenanceScreen } from '@/features/errors/shared/error/maintenance';
import { FullPageSkeleton } from '@/components/ui/full-page-skeleton';
import { AccountSwitchOverlay } from '@/components/shared/account-switch-overlay';

import { useHydrated } from "@/hooks/use-hydrated";
import { useQuery } from "@tanstack/react-query";

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isLoggedIn, currentUser } = useAppStore();
  const hydrated = useHydrated();
  const { data: settings, isLoading: maintenanceLoading } = useQuery({
    queryKey: ["platform-settings", "maintenance", currentUser?.id],
    enabled: Boolean(isLoggedIn && currentUser && currentUser.role !== "super_admin"),
    retry: false,
    staleTime: 0,
    queryFn: async ({ signal }) => {
      const res = await apiFetch("/api/platform-settings", { signal });
      const items = res.ok ? await res.json() : [];
      return Array.isArray(items) ? items : [];
    },
  });
  const maintenanceActive = settings?.find(item => item.key === "maintenance_mode")?.value === "true";
  const maintenanceMessage = settings?.find(item => item.key === "maintenance_message")?.value ?? "";
  const isSuperAdmin = currentUser?.role === "super_admin";
  // The shell is on screen and the maintenance check is done: what the switch overlay waits for.
  const ready = hydrated && isLoggedIn && (isSuperAdmin || !maintenanceLoading);

  const shell = !hydrated
    ? <FullPageSkeleton />
    : !isLoggedIn
      ? <LoginScreen />
      : !ready
        ? <FullPageSkeleton />
        : !isSuperAdmin && maintenanceActive
          ? <MaintenanceScreen message={maintenanceMessage} />
          : <AppLayout>{children}</AppLayout>;

  return (
    <>
      {shell}
      {isLoggedIn && <AccountSwitchOverlay ready={ready} />}
    </>
  );
}
