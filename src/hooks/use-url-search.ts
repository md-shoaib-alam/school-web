"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  window.addEventListener("popstate", listener);
  listeners.add(listener);
  return () => {
    window.removeEventListener("popstate", listener);
    listeners.delete(listener);
  };
}

const snapshot = () => window.location.search;
const serverSnapshot = () => "";

export function listHref(current: string, changes: Record<string, string>) {
  const url = new URL(current);
  for (const [key, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  return url.pathname + url.search + url.hash;
}

// Next integrates native history updates. Notify controlled inputs immediately
// without waiting for a route transition or adding a history entry per letter.
function updateQuery(changes: Record<string, string>, push = false) {
  const href = listHref(window.location.href, changes);
  if (href === location.pathname + location.search + location.hash) return;
  if (push) window.history.pushState(null, "", href);
  else window.history.replaceState(null, "", href);
  listeners.forEach(listener => listener());
}

export function useListQuery() {
  const query = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return [new URLSearchParams(query), updateQuery] as const;
}

export function usePaymentStudent() {
  const query = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const studentId = new URLSearchParams(query).get("studentId") ?? "";
  const selectStudent = useCallback((id: string) => updateQuery({ studentId: id }, !!id), []);
  return [studentId, selectStudent] as const;
}

export function useUrlSearch(key = "search") {
  const query = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const setSearch = useCallback((value: string) => updateQuery({ [key]: value, page: "" }), [key]);
  return [new URLSearchParams(query).get(key) ?? "", setSearch] as const;
}

function positive(value: string | null, fallback: number) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : fallback;
}

export function useRosterSearch() {
  const [search, setSearch] = useUrlSearch();
  const params = new URLSearchParams(useSyncExternalStore(subscribe, snapshot, serverSnapshot));
  const currentPage = positive(params.get("page"), 1);
  const itemsPerPage = positive(params.get("limit"), 15);
  const updateUrlParams = useCallback((page: number, limit?: number) => {
    updateQuery({
      page: page > 1 ? String(page) : "",
      ...(limit === undefined ? {} : { limit: limit === 15 ? "" : String(limit) }),
    });
  }, []);
  return { search, setSearch, currentPage, itemsPerPage, updateUrlParams };
}
