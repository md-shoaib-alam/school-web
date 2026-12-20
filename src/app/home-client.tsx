"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useAppStore } from "@/store/use-app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { maintenanceQuery } from "@/lib/maintenance-query";
import { LoginScreen } from "@/features/identity/shared/login";
import { FullPageSkeleton } from "@/components/ui/full-page-skeleton";

export default function HomeClient({ initialHasToken }: { initialHasToken: boolean }) {
  const isLoggedIn = useAppStore(state => state.isLoggedIn);
  const user = useAppStore(state => state.currentUser);
  const screen = useAppStore(state => state.currentScreen);
  const tenantId = useAppStore(state => state.currentTenantId);
  const hydrated = useHydrated();
  const router = useRouter();
  const queries = useQueryClient();

  useEffect(() => {
    if (!hydrated || !isLoggedIn || !user) return;
    const prefix = user.tenantSlug || user.tenantId || tenantId;
    if (!prefix && user.role !== "super_admin") return;

    if (user.role !== "super_admin") {
      void queries.prefetchQuery(maintenanceQuery(user.id));
    }
    router.replace(prefix ? `/${encodeURIComponent(prefix)}/${screen}` : `/${screen}`);
  }, [hydrated, isLoggedIn, user, tenantId, screen, queries, router]);

  if (hydrated ? !isLoggedIn : !initialHasToken) {
    // A cached guest document can outlive login. Check before the form paints.
    // Only the hydrated store decides whether to navigate.
    return (
      <>
        {!hydrated && <script dangerouslySetInnerHTML={{ __html:
          'try { if (/(^|; *)school_token=[^;]+/.test(document.cookie)) document.documentElement.dataset.sessionHint="1" } catch {}'
        }} />}
        {!hydrated && <div className="hidden [html[data-session-hint]_&]:block"><FullPageSkeleton /></div>}
        <div className={hydrated ? undefined : "[html[data-session-hint]_&]:hidden"}><LoginScreen /></div>
      </>
    );
  }

  return <FullPageSkeleton />;
}
