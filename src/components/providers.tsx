"use client";

import { useEffect } from "react";
import { restoreAccountQueries, shouldPersistQuery } from "@/lib/account-query-cache";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { persistQueryClientSubscribe } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { accountCacheKey, getActiveAccount, useAppStore } from "@/store/use-app-store";
import { Toaster } from "sonner";
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll-provider";
import { isVeryLowPerformanceDevice } from "@/lib/perf";
import { useTheme } from "next-themes";
import { CheckCircle2, AlertCircle, AlertTriangle, Info, Loader2, X } from "lucide-react";

function ToasterProvider() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster 
      closeButton
      expand={true}
      visibleToasts={3}
      gap={8}
      offset={{ top: 16 }}
      mobileOffset={{ top: 16 }}
      position="top-center" 
      duration={3500} 
      swipeDirections={["left", "right"]}
      theme={(resolvedTheme as "light" | "dark" | "system") || "system"}
      icons={{
        success: <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />,
        error: <AlertCircle className="size-4 text-rose-600 dark:text-rose-400" />,
        warning: <AlertTriangle className="size-4 text-amber-600 dark:text-amber-400" />,
        info: <Info className="size-4 text-[#0D9488] dark:text-teal-400" />,
        loading: <Loader2 className="size-4 animate-spin text-[#0D9488] dark:text-teal-400" />,
        close: <X className="size-3.5" />,
      }}
    />
  );
}

// Restore before the first query observer can start a duplicate request.
if (typeof window !== "undefined") {
  try {
    localStorage.removeItem("SCHOOL_SAAS_OFFLINE_CACHE");
    const user = useAppStore.getState().currentUser;
    if (user) restoreAccountQueries(queryClient, user, localStorage);
  } catch { /* Missing or corrupt storage falls back to normal queries. */ }
}

export function Providers({ children }: { children: React.ReactNode }) {
  const cacheKey = useAppStore(state => state.currentUser && accountCacheKey(state.currentUser));
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isVeryLowPerformanceDevice()) {
      document.documentElement.classList.add("perf-low");
      return () => document.documentElement.classList.remove("perf-low");
    }
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Programmatic smooth scrolls bypass the CSS kill switch; force them instant.
      const origEl = Element.prototype.scrollTo;
      Element.prototype.scrollTo = function (this: Element, ...args: any[]) {
        if (args[0] && typeof args[0] === "object" && args[0].behavior === "smooth") {
          args[0] = { ...args[0], behavior: "auto" };
        }
        return (origEl as any).apply(this, args as any);
      } as typeof Element.prototype.scrollTo;
      const origWin = window.scrollTo;
      window.scrollTo = ((...args: any[]) => {
        if (args[0] && typeof args[0] === "object" && args[0].behavior === "smooth") {
          args[0] = { ...args[0], behavior: "auto" };
        }
        return (origWin as any).apply(window, args as any);
      }) as typeof window.scrollTo;
      return () => {
        Element.prototype.scrollTo = origEl;
        window.scrollTo = origWin;
      };
    }
  }, []);

  useEffect(() => {
    if (!cacheKey) return;
    const persister = createSyncStoragePersister({
      key: cacheKey,
      storage: {
        getItem: key => localStorage.getItem(key),
        removeItem: key => localStorage.removeItem(key),
        setItem: (key, value) => {
          // A throttled write may fire after logout or a switch in another tab.
          const active = getActiveAccount();
          if (active && accountCacheKey(active.user) === key) localStorage.setItem(key, value);
        },
      },
    });
    return persistQueryClientSubscribe({
      queryClient,
      persister,
      dehydrateOptions: {
        shouldDehydrateMutation: () => false,
        shouldDehydrateQuery: query => shouldPersistQuery(query.queryKey, query.state.status),
      },
    });
  }, [cacheKey]);

  return (
    <QueryClientProvider client={queryClient}>
      <SmoothScrollProvider>
        {children}
        <ToasterProvider />
      </SmoothScrollProvider>
    </QueryClientProvider>
  );
}
