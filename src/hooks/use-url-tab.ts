"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

const slug = (id: string) => id.replaceAll("_", "-");

export function readTab<T extends string>(value: string | null, fallback: T, choices: readonly T[]): T {
  return choices.find(id => value === id || value === slug(id)) ?? fallback;
}

// Leave the route, school, unrelated filters and hash untouched.
export function tabHref(current: string, next: string, fallback: string, key = "tab") {
  const url = new URL(current);
  if (next === fallback) url.searchParams.delete(key);
  else url.searchParams.set(key, slug(next));
  return url.pathname + url.search + url.hash;
}

export function useUrlTab<const T extends string>(
  fallback: T, choices: readonly T[], key = "tab",
) {
  const params = useSearchParams();
  const selected = readTab(params.get(key), fallback, choices);
  const change = useCallback((next: string) => {
    if (!choices.some(id => id === next)) return;
    const current = window.location.href;
    const href = tabHref(current, next, fallback, key);
    if (new URL(href, current).href !== current) window.history.pushState(null, "", href);
  }, [choices, fallback, key]);
  return [selected, change] as const;
}
