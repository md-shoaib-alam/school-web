import { dehydrate, hydrate, type QueryClient } from "@tanstack/react-query";
import { accountCacheKey, getActiveAccount } from "@/store/app-store/accounts";
import type { AppUser } from "@/store/app-store/types";

const maxAge = 30 * 60_000;
const memoryOnly = new Set([
  "profile-documents", "student-detail", "parents-for-student-link", "leave-requests",
  "staff-attendance", "tenant-settings", "school-operations", "tenant-invoices", "admin-tickets", "exam-preview", "academic-report", "school-settings-form",
  "students-min", "students-min-infinite", "platform-settings",
]);

export function shouldPersistQuery(key: readonly unknown[], status: string) {
  return status === "success" &&
    !memoryOnly.has(String(key[0])) &&
    !(key[0] === "attendance" && key[1] === "report") &&
    key[1] !== "register-directory" && key[1] !== "ticket-assignees" && key[1] !== "role-directory" &&
    !(key[0] === "students" && ["roster", "me", "class-options", "min"].includes(String(key[1]))) &&
    !key.includes("tenant-resolution") && !key.includes("report-roster") &&
    !/^(attendance-|teacher-attendance$|class-attendance-day$|fees$|fee-|family-billing$|family-transport$)/.test(String(key[0]));
}

export function restoreAccountQueries(queryClient: QueryClient, user: AppUser, storage: Pick<Storage, "getItem">) {
  const raw = storage.getItem(accountCacheKey(user));
  if (!raw) return;
  const cache: { clientState: ReturnType<typeof dehydrate> } = JSON.parse(raw);
  const cutoff = Date.now() - maxAge;
  const queries = cache.clientState.queries.filter(query =>
    query.state.dataUpdatedAt >= cutoff && shouldPersistQuery(query.queryKey, query.state.status)
  );
  hydrate(queryClient, { queries, mutations: [] });
}

// Coalesce before traversing the cache. A storage-only throttle still builds a
// full snapshot for every fetch, retry, and observer update.
export function subscribeAccountQueries(client: QueryClient, key: string) {
  let timer: number | undefined;
  function flush() {
    if (timer === undefined) return;
    window.clearTimeout(timer);
    timer = undefined;
    try {
      const active = getActiveAccount();
      if (!active || accountCacheKey(active.user) !== key) return;
      const timestamp = Date.now();
      const clientState = dehydrate(client, {
        shouldDehydrateMutation: () => false,
        shouldDehydrateQuery: query => !query.state.isInvalidated &&
          query.state.dataUpdatedAt >= timestamp - maxAge &&
          shouldPersistQuery(query.queryKey, query.state.status),
      });
      localStorage.setItem(key, JSON.stringify({ timestamp, buster: "", clientState }));
    } catch { /* Storage may be disabled or full. Keep the in-memory cache. */ }
  }
  function schedule() {
    if (timer === undefined) timer = window.setTimeout(flush, 1000);
  }
  const unsubscribe = client.getQueryCache().subscribe(event => {
    if (event.type === "updated") {
      if (!["success", "invalidate", "error", "setState"].includes(event.action.type)) return;
    } else if (event.type !== "removed") return;
    if (shouldPersistQuery(event.query.queryKey, "success")) schedule();
  });
  // Include any data seeded during sign-in before this subscription mounted.
  schedule();
  window.addEventListener("pagehide", flush);
  return () => {
    window.removeEventListener("pagehide", flush);
    unsubscribe();
    window.clearTimeout(timer);
  };
}
