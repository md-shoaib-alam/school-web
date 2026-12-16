import { useSyncExternalStore } from "react";

type Mode = "grid" | "table";
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("view-mode-change", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("view-mode-change", update);
  };
}

export function useViewMode(key: string, defaultMode: Mode = "grid") {
  const storageKey = `view-mode-${key}`;
  const mode = useSyncExternalStore(subscribe, () => {
    const saved = localStorage.getItem(storageKey);
    return saved === "grid" || saved === "table" ? saved : defaultMode;
  }, () => defaultMode);
  const toggle = (next: Mode) => {
    localStorage.setItem(storageKey, next);
    window.dispatchEvent(new Event("view-mode-change"));
  };
  return [mode, toggle] as const;
}
