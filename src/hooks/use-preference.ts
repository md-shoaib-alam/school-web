import { useCallback, useSyncExternalStore } from "react";

export function usePreference(key: string, event: string, fallback: string) {
  const subscribe = useCallback((listener: () => void) => {
    window.addEventListener("storage", listener);
    window.addEventListener(event, listener);
    return () => {
      window.removeEventListener("storage", listener);
      window.removeEventListener(event, listener);
    };
  }, [event]);
  return useSyncExternalStore(subscribe, () => {
    try { return localStorage.getItem(key) ?? fallback; }
    catch { return fallback; }
  }, () => fallback);
}

export function useDashboardLayout(fallback = "comprehensive") {
  return usePreference("schoolsaas_dashboard_layout_preference", "schoolsaas_dashboard_layout_pref_changed", fallback);
}
