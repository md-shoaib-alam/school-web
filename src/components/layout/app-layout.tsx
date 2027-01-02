"use client";

import {useAiAccess} from "@/features/ai/hooks/use-ai-access";
import {Sparkles as ChatIcon} from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";
import { useState, useEffect, useCallback, useMemo, useRef, type TouchEvent } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useAppStore } from "@/store/use-app-store";
import { cn } from "@/lib/utils";
import { useTenantResolution } from "@/lib/graphql/hooks/platform.hooks";
import { hasPermission, isRootAdmin } from "@/lib/permissions";
import { ChangePasswordModal } from "@/components/modals/change-password-modal";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { useFamilyTransport } from "@/features/transport/use-family-transport";
import { navItems } from "./nav-config";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { RotateCw } from "lucide-react";
import { getCookie } from "@/lib/cookies";
import { NotificationProvider } from "@/components/providers/notification-provider";
import { PlatformNoticeBar } from "./platform-notice-bar";
import { SubscriptionExpiredScreen } from "@/features/billing/shared/subscription-expired";
import { SEO_CONFIG } from "@/lib/seo/config";

function LoadingProgress() {
  const isInitialFetching = useIsFetching({
    predicate: (query) => query.state.status === "pending",
  });
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");

  useEffect(() => {
    if (isInitialFetching > 0) {
      if (phase === "loading") return;
      const timer = setTimeout(() => setPhase("loading"), 180);
      return () => clearTimeout(timer);
    }
    if (phase === "loading") {
      setPhase("done");
      return;
    }
    if (phase === "done") {
      const timer = setTimeout(() => setPhase("idle"), 260);
      return () => clearTimeout(timer);
    }
  }, [isInitialFetching, phase]);

  if (phase === "idle") return null;
  return <div className="loading-progress-bar" data-state={phase} />;
}

import { FullPageSkeleton } from "@/components/ui/full-page-skeleton";

const PLATFORM_ROUTES = new Set([
  "dashboard",
  "tenants",
  "deleted-tenants",
  "bulk-attendance-import",
  "billing",
  "users",
  "audit-logs",
  "platform-analytics",
  "integrations",
  "roadmap",
  "roles",
  "staff",
  "manage-admins",
  "subscriptions",
  "settings",
  "school-subscriptions",
  "platform-notices",
  "send-notification",
  "profile",
  "reports",
  "fee-pdfs",
  "queue-status",
]);

function isPlatformRoute(screen: string): boolean {
  return PLATFORM_ROUTES.has(screen);
}

function isTenantRootPath(p: string, currentUser: any, currentTenantSlug: string | null): boolean {
  return p === currentUser?.tenantId ||
         p === currentTenantSlug ||
         p === currentUser?.tenantSlug;
}

const YEAR_SEGMENT = /^20\d{2}-\d{2,4}$/;

function resolveScreenFromPathname(
  pathname: string,
  currentUser: any,
  currentTenantSlug: string | null
): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length >= 2) {
    if (YEAR_SEGMENT.test(parts[1])) {
      return parts[2] || "dashboard";
    }
    return parts[1];
  }
  if (parts.length === 1) {
    return isTenantRootPath(parts[0], currentUser, currentTenantSlug) ? "dashboard" : parts[0];
  }
  return "dashboard";
}

function shouldIncludeItem(
  item: any,
  currentUser: any
): boolean {
  if (item.key === "dashboard") return true;
  if (item.rootOnly) return isRootAdmin(currentUser);
  if (!item.permModule) return true;
  return hasPermission(currentUser, item.permModule, "view");
}

function getFilteredNavItems(
  currentUser: any
) {
  if (!currentUser) return [];
  const allItems = navItems[currentUser.role] || [];
  return allItems
    .map((item) => {
      // 1. If the parent group itself requires a permission, check it first
      if (item.permModule && !shouldIncludeItem(item, currentUser)) {
        return null;
      }

      // 2. Filter children
      if (item.children && item.children.length > 0) {
        const filteredChildren = item.children.filter((child: any) => {
          const effectiveChild = child.permModule !== undefined
            ? child
            : { ...child, permModule: item.permModule };
          return shouldIncludeItem(effectiveChild, currentUser);
        });
        if (filteredChildren.length === 0) return null;
        return { ...item, children: filteredChildren };
      }

      return shouldIncludeItem(item, currentUser) ? item : null;
    })
    .filter(Boolean) as typeof allItems;
}

function isStatusExpired(status: string | undefined): boolean {
  if (!status) return false;
  // A cancelled school keeps access until its endDate, so expiry is date-driven
  return status !== "active" && status !== "trial" && status !== "cancelled";
}

function isDateExpired(endDate: string | Date | undefined): boolean {
  if (!endDate) return false;
  return new Date(endDate) < new Date();
}

function checkSubscriptionExpired(resolvedTenant: any, isSuperAdmin: boolean): boolean {
  if (!resolvedTenant || isSuperAdmin) return false;
  return isStatusExpired(resolvedTenant.status) || isDateExpired(resolvedTenant.endDate);
}

function getStaffPref(val: string | null): string {
  return val === "enabled" ? "comprehensive" : "minimal";
}

function resolveLayoutPref(val: string | null, isStaff: boolean): string | null {
  if (!val) return null;
  return isStaff ? getStaffPref(val) : val;
}

function useLayoutPreference(currentUser: any) {
  const [layoutPref, setLayoutPref] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !currentUser) return;
    const isStaff = currentUser.role === "staff";

    const initializePref = () => {
      const key = isStaff 
        ? "schoolsaas_staff_sidebar_preference" 
        : "schoolsaas_dashboard_layout_preference";
      const pref = localStorage.getItem(key);
      setLayoutPref(resolveLayoutPref(pref, isStaff));
    };

    initializePref();

    const handlePrefChange = (e: any) => {
      if (e.detail) {
        setLayoutPref(resolveLayoutPref(e.detail, isStaff));
      }
    };

    window.addEventListener("schoolsaas_dashboard_layout_pref_changed", handlePrefChange);
    window.addEventListener("schoolsaas_staff_sidebar_pref_changed", handlePrefChange);
    return () => {
      window.removeEventListener("schoolsaas_dashboard_layout_pref_changed", handlePrefChange);
      window.removeEventListener("schoolsaas_staff_sidebar_pref_changed", handlePrefChange);
    };
  }, [currentUser?.role, currentUser?.id]);

  return layoutPref;
}

function useTenantSync(
  resolvedTenant: any,
  currentTenantSlug: string | null,
  currentTenantId: string | null,
  setCurrentTenant: any
) {
  useEffect(() => {
    if (!resolvedTenant) return;
    const hasTenantChanged =
      resolvedTenant.slug !== currentTenantSlug ||
      resolvedTenant.id !== currentTenantId;
    if (hasTenantChanged) {
      setCurrentTenant(
        resolvedTenant.id,
        resolvedTenant.name,
        resolvedTenant.slug,
        resolvedTenant.logo
      );
    }
  }, [resolvedTenant, currentTenantSlug, currentTenantId, setCurrentTenant]);
}

function useCookieAuthGuard(currentUser: any) {
  useEffect(() => {
    if (!currentUser) return;

    let redirectPending: ReturnType<typeof setTimeout> | null = null;

    const checkAuth = () => {
      const token = getCookie("school_token");
      if (!token) {
        // Debounce: wait 2 s then re-check before redirecting.
        // This prevents a false-logout during the brief window when
        // the old cookie is cleared and the new rotated token is
        // being written (token rotation race condition).
        if (!redirectPending) {
          redirectPending = setTimeout(() => {
            redirectPending = null;
            if (!getCookie("school_token")) {
              window.location.replace("/");
            }
          }, 2000);
        }
      } else {
        // Cookie is present — cancel any pending redirect
        if (redirectPending) {
          clearTimeout(redirectPending);
          redirectPending = null;
        }
      }
    };

    checkAuth();
    // Check every 30 s instead of 5 s — reduces race risk and CPU overhead
    const interval = setInterval(checkAuth, 30_000);
    return () => {
      clearInterval(interval);
      if (redirectPending) clearTimeout(redirectPending);
    };
  }, [currentUser?.id]);
}

function useAppNavigation(opts: {
  isSuperAdmin: boolean;
  currentTenantSlug: string | null;
  currentTenantId: string | null;
  push: any;
  setCurrentScreen: any;
  setSidebarOpen: any;
}) {
  const {
    isSuperAdmin,
    currentTenantSlug,
    currentTenantId,
    push,
    setCurrentScreen,
    setSidebarOpen,
  } = opts;

  const navigateTo = useCallback((screen: string) => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
    
    setCurrentScreen(screen);
    const tenantIdentifier = currentTenantSlug || currentTenantId;

    if (isSuperAdmin && isPlatformRoute(screen)) {
      push(`/${screen}`);
      return;
    }

    if (!tenantIdentifier) {
      push(`/${screen}`);
    } else {
      push(`/${tenantIdentifier}/${screen}`);
    }
  }, [currentTenantId, currentTenantSlug, isSuperAdmin, push, setCurrentScreen, setSidebarOpen]);

  useEffect(() => {
    const handleNavigationEvent = (e: any) => {
      if (e.detail) {
        navigateTo(e.detail);
      }
    };
    window.addEventListener("super-admin-navigate", handleNavigationEvent);
    return () => window.removeEventListener("super-admin-navigate", handleNavigationEvent);
  }, [navigateTo]);

  return navigateTo;
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { slug } = useParams();
  const currentUser = useAppStore(store => store.currentUser);
  const currentTenantId = useAppStore(store => store.currentTenantId);
  const currentTenantSlug = useAppStore(store => store.currentTenantSlug);
  const currentTenantName = useAppStore(store => store.currentTenantName);
  const setCurrentTenant = useAppStore(store => store.setCurrentTenant);
  const currentScreen = useAppStore(store => store.currentScreen);
  const setCurrentScreen = useAppStore(store => store.setCurrentScreen);
  const sidebarOpen = useAppStore(store => store.sidebarOpen);
  const setSidebarOpen = useAppStore(store => store.setSidebarOpen);
  const refreshPermissions = useAppStore(store => store.refreshPermissions);

  const pathname = usePathname();
  const { push, refresh } = useRouter();
  const queryClient = useQueryClient();
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const isMounted = useHydrated();

  // Pull-to-refresh across all modules inside the scrollable <main> container
  const mainRef = useRef<HTMLElement>(null);
  const touchStartYRef = useRef(0);
  const touchStartXRef = useRef(0);
  const canPullRef = useRef(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleMainTouchStart = useCallback((e: TouchEvent<HTMLElement>) => {
    const mainEl = mainRef.current;
    if (!mainEl || isRefreshing || sidebarOpen || e.touches.length !== 1) {
      canPullRef.current = false;
      return;
    }
    if (mainEl.scrollTop > 0) {
      canPullRef.current = false;
      return;
    }
    // Do not hijack pull if an inner scrollable container is scrolled down
    let node = e.target as HTMLElement | null;
    while (node && node !== mainEl) {
      if (node.scrollTop > 0) {
        canPullRef.current = false;
        return;
      }
      node = node.parentElement;
    }
    touchStartYRef.current = e.touches[0].clientY;
    touchStartXRef.current = e.touches[0].clientX;
    canPullRef.current = true;
  }, [isRefreshing, sidebarOpen]);

  const handleMainTouchMove = useCallback((e: TouchEvent<HTMLElement>) => {
    if (!canPullRef.current || isRefreshing || e.touches.length !== 1) return;
    const dy = e.touches[0].clientY - touchStartYRef.current;
    const dx = Math.abs(e.touches[0].clientX - touchStartXRef.current);
    if (dx > Math.abs(dy) && dy < 20) {
      canPullRef.current = false;
      setPullDistance(0);
      return;
    }
    if (dy > 8 && (mainRef.current?.scrollTop ?? 0) <= 0) {
      setPullDistance(Math.min(76, (dy - 8) * 0.45));
    } else if (dy <= 0) {
      setPullDistance(0);
    }
  }, [isRefreshing]);

  const handleMainTouchEnd = useCallback(() => {
    if (!canPullRef.current) return;
    canPullRef.current = false;
    if (pullDistance >= 52 && !isRefreshing) {
      setIsRefreshing(true);
      setPullDistance(48);
      Promise.allSettled([
        queryClient.invalidateQueries(),
        Promise.resolve(refresh()),
      ]).finally(() => {
        setTimeout(() => {
          setIsRefreshing(false);
          setPullDistance(0);
        }, 450);
      });
    } else {
      setPullDistance(0);
    }
  }, [pullDistance, isRefreshing, queryClient, refresh]);

  // Sync tenant context from slug
  const { data: resolvedTenant } = useTenantResolution(slug as string);

  const layoutPref = useLayoutPreference(currentUser);
  useTenantSync(resolvedTenant, currentTenantSlug, currentTenantId, setCurrentTenant);
  useCookieAuthGuard(currentUser);



  // Refresh permissions from DB on mount
  useEffect(() => {
    refreshPermissions();
  }, [refreshPermissions]);

  // Determine current screen from pathname
  const resolvedScreen = useMemo(() => {
    return resolveScreenFromPathname(pathname, currentUser, currentTenantSlug);
  }, [pathname, currentUser, currentTenantSlug]);

  // Sync store screen with URL resolved screen to prevent navigation locks
  useEffect(() => {
    if (resolvedScreen && resolvedScreen !== currentScreen) {
      setCurrentScreen(resolvedScreen);
    }
  }, [resolvedScreen, currentScreen, setCurrentScreen]);

  const isSuperAdmin = currentUser?.role === "super_admin";

  // Keep browser tab title consistent: "<School Name> | <Company Name>" (or "<Company Name>")
  useEffect(() => {
    const schoolName = isSuperAdmin
      ? ""
      : (resolvedTenant?.name || currentTenantName || "").trim();
    const desiredTitle = schoolName ? `${schoolName} | ${SEO_CONFIG.brandName}` : SEO_CONFIG.brandName;

    const applyTitle = () => {
      if (document.title !== desiredTitle) {
        document.title = desiredTitle;
      }
    };

    applyTitle();

    // Guard against Next.js client router / cached RSC metadata overwriting document.title asynchronously
    const titleEl = document.querySelector("title");
    if (!titleEl || typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(applyTitle);
    observer.observe(titleEl, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [isSuperAdmin, resolvedTenant?.name, currentTenantName, pathname]);

  // Filter nav items based on permissions
  const {allowed:canChat}=useAiAccess();
  const { data: rides } = useFamilyTransport();
  const items = useMemo(() => {
    const visible=getFilteredNavItems(currentUser);
    if(currentUser?.role==="admin") return visible;
    const result=visible.filter(item=>(item.key !== "transport-location" || !!rides?.length) && item.key!=="ai-group" && item.key!=="ai");
    if(canChat)result.push({key:"ai",label:"Ask AI",icon:<ChatIcon className="size-4"/>});
    return result;
  }, [currentUser,canChat,rides]);

  // --- SUBSCRIPTION CHECK LOGIC ---
  const isExpired = useMemo(() => {
    return checkSubscriptionExpired(resolvedTenant, isSuperAdmin);
  }, [resolvedTenant, isSuperAdmin]);

  // Whitelist screen so admin can actually pay while expired!
  const isExemptFromLock = 
    resolvedScreen === "school-subscription" || 
    resolvedScreen === "manage-plan" || 
    isSuperAdmin;

  const navigateTo = useAppNavigation({
    isSuperAdmin,
    currentTenantSlug,
    currentTenantId,
    push,
    setCurrentScreen,
    setSidebarOpen,
  });

  // Listen for open-change-password events from deep components
  useEffect(() => {
    const handleOpenPasswordModal = () => {
      setIsChangePasswordOpen(true);
    };
    window.addEventListener("open-change-password", handleOpenPasswordModal);
    return () => window.removeEventListener("open-change-password", handleOpenPasswordModal);
  }, []);

  if (!currentUser) return <FullPageSkeleton />;

  return (
    <NotificationProvider>
      <div
        className={cn(
          "h-dvh w-screen flex flex-col overflow-hidden bg-zinc-200/60 dark:bg-black p-1.5 sm:p-2 lg:p-2.5 transition-opacity duration-200",
          !isMounted ? "opacity-0" : "opacity-100"
        )}
      >
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden rounded-2xl lg:rounded-3xl border border-border/80 shadow-xs bg-sidebar relative">
          <PlatformNoticeBar />
          <div className="flex-1 flex min-h-0 overflow-hidden">
            <LoadingProgress />
            {/* Mobile overlay */}

            {/* Mobile overlay with smooth fade */}
            <div
              className={cn(
                "fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300 ease-spring",
                sidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
              )}
              onClick={() => setSidebarOpen(false)}
              aria-hidden={!sidebarOpen}
            />

            {/* Sidebar */}
            <Sidebar
              items={items}
              resolvedScreen={resolvedScreen}
              navigateTo={navigateTo}
              setIsChangePasswordOpen={setIsChangePasswordOpen}
              layoutPref={layoutPref}
            />

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
              {/* Top Header */}
              <Header
                items={items}
                resolvedScreen={resolvedScreen}
                layoutPref={layoutPref}
                onPasswordChange={() => setIsChangePasswordOpen(true)}
              />

              {/* Page Content */}
              <main
                ref={mainRef}
                data-lenis-scroll-container
                onTouchStart={handleMainTouchStart}
                onTouchMove={handleMainTouchMove}
                onTouchEnd={handleMainTouchEnd}
                onTouchCancel={handleMainTouchEnd}
                className="flex-1 overflow-y-auto no-scrollbar p-2.5 sm:p-4 lg:p-6 overscroll-contain"
              >
                {(pullDistance > 0 || isRefreshing) && (
                  <div
                    className={cn(
                      "pointer-events-none relative z-30 flex items-center justify-center transition-all duration-150",
                      (isRefreshing || pullDistance >= 28) && "mb-2"
                    )}
                    style={{
                      height: `${isRefreshing ? 48 : pullDistance}px`,
                      opacity: isRefreshing ? 1 : Math.min(1, pullDistance / 32),
                    }}
                  >
                    <div
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#0D9488]/25 bg-white/95 dark:bg-zinc-900/95 px-3 text-[11px] font-semibold text-[#0F766E] dark:text-teal-300 shadow-sm shrink-0"
                      style={{
                        transform: `scale(${isRefreshing ? 1 : Math.min(1, 0.85 + (pullDistance / 52) * 0.15)})`,
                      }}
                    >
                      <RotateCw className={cn("size-3.5 text-[#0D9488] shrink-0", isRefreshing && "animate-spin")} />
                      <span className="whitespace-nowrap">
                        {isRefreshing ? "Refreshing..." : pullDistance >= 52 ? "Release to refresh" : "Pull to refresh"}
                      </span>
                    </div>
                  </div>
                )}
                {isExpired && !isExemptFromLock ? (
                  <SubscriptionExpiredScreen 
                    tenantName={resolvedTenant?.name || currentTenantName || "School"} 
                    tenantSlug={resolvedTenant?.slug || currentTenantSlug || ""}
                    role={currentUser.role}
                    endDate={resolvedTenant?.endDate}
                    status={resolvedTenant?.status}
                    plan={resolvedTenant?.plan}
                  />
                ) : (
                  children
                )}
              </main>
            </div>
          </div>
        </div>
        <ChangePasswordModal
          open={isChangePasswordOpen}
          onOpenChange={setIsChangePasswordOpen}
        />
      </div>
    </NotificationProvider>
  );
}
