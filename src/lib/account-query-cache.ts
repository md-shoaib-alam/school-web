import { hydrate, type QueryClient } from "@tanstack/react-query";
import type { PersistedClient } from "@tanstack/react-query-persist-client";
import { accountCacheKey } from "@/store/app-store/accounts";
import type { AppUser } from "@/store/app-store/types";

export function shouldPersistQuery(key: readonly unknown[], status: string) {
  return status === "success" &&
    !["leave-requests", "admin-tickets", "exam-preview", "academic-report", "school-settings-form"].includes(String(key[0])) &&
    key[1] !== "ticket-assignees" &&
    !(key[0] === "students" && (key[1] === "roster" || key[1] === "me")) &&
    key[0] !== "platform-settings" && !key.includes("tenant-resolution") && !key.includes("report-roster") &&
    !/^(attendance-|teacher-attendance$|class-attendance-day$|fees$|fee-|family-billing$|family-transport$)/.test(String(key[0]));
}

export function restoreAccountQueries(queryClient: QueryClient, user: AppUser, storage: Pick<Storage, "getItem">) {
  const raw = storage.getItem(accountCacheKey(user));
  if (!raw) return;
  const cache: PersistedClient = JSON.parse(raw);
  const cutoff = Date.now() - 30 * 60 * 1000;
  const queries = cache.clientState.queries.filter(query =>
    query.state.dataUpdatedAt >= cutoff && shouldPersistQuery(query.queryKey, query.state.status)
  );
  hydrate(queryClient, { queries, mutations: [] });
}
