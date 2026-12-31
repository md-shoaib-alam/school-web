"use client";

import { useState, useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { persistQueryClient, type PersistedClient } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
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

function shouldPersistQuery(key: readonly unknown[], status: string) {
  return status === "success" &&
    !(key[0] === "students" && key[1] === "roster") &&
    key[0] !== "platform-settings" && !key.includes("tenant-resolution") && !key.includes("report-roster") &&
    !/^(attendance-|teacher-attendance$|class-attendance-day$|fees$|fee-|family-billing$|family-transport$)/.test(String(key[0]));
}

export function Providers({ children }: { children: React.ReactNode }) {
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
    if (typeof window === "undefined") return;

    const persister = createSyncStoragePersister({
      storage: window.localStorage,
      key: "SCHOOL_SAAS_OFFLINE_CACHE",
      deserialize: raw => {
        // Older caches contain pending promises serialized as empty objects.
        const cache: PersistedClient = JSON.parse(raw);
        cache.clientState.queries = cache.clientState.queries.filter(query =>
          shouldPersistQuery(query.queryKey, query.state.status)
        );
        return cache;
      },
    });

    const [unsubscribe] = persistQueryClient({
      queryClient,
      persister,
      maxAge: 30 * 60 * 1000, // 30 minutes
      dehydrateOptions: {
        shouldDehydrateQuery: query => shouldPersistQuery(query.queryKey, query.state.status),
      },
    });

    return unsubscribe;
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SmoothScrollProvider>
        {children}
        <ToasterProvider />
      </SmoothScrollProvider>
    </QueryClientProvider>
  );
}
