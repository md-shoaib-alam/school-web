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

export const OPENUI_DASHBOARD_PREF_KEY = "schoolsaas_use_openui_dashboard";
export const OPENUI_DASHBOARD_PREF_EVENT = "schoolsaas_use_openui_dashboard_changed";

export function useOpenUIDashboardMode() {
  return usePreference(OPENUI_DASHBOARD_PREF_KEY, OPENUI_DASHBOARD_PREF_EVENT, "default");
}

export function setOpenUIDashboardMode(enabled: boolean) {
  const value = enabled ? "openui" : "default";
  try {
    localStorage.setItem(OPENUI_DASHBOARD_PREF_KEY, value);
    window.dispatchEvent(new CustomEvent(OPENUI_DASHBOARD_PREF_EVENT, { detail: value }));
  } catch {
    // ignore storage errors
  }
}
