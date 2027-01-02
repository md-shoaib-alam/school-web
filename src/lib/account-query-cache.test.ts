import { expect, test } from "bun:test";
import { dehydrate, QueryClient } from "@tanstack/react-query";
import { accountCacheKey } from "@/store/app-store/accounts";
import type { AppUser } from "@/store/app-store/types";
import { restoreAccountQueries } from "./account-query-cache";

test("restore only fresh eligible data for the matching account, role and school", async () => {
  const user = { id: "one", role: "student", tenantId: "a" } as AppUser;
  const source = new QueryClient();
  source.setQueryData(["notices"], ["cached"]);
  source.setQueryData(["students", "me"], { id: "private" });
  source.setQueryData(["fees"], [100]);
  source.setQueryData(["old"], true, { updatedAt: Date.now() - 31 * 60_000 });
  const raw = JSON.stringify({ clientState: dehydrate(source) });
  const storage = { getItem: (key: string) => key === accountCacheKey(user) ? raw : null };
  const client = new QueryClient();
  for (const change of [{ id: "two" }, { tenantId: "b" }, { role: "teacher" as const }]) {
    restoreAccountQueries(client, { ...user, ...change }, storage);
    expect(client.getQueryCache().getAll()).toHaveLength(0);
  }
  restoreAccountQueries(client, user, storage);
  expect(client.getQueryCache().getAll()).toHaveLength(1);
  expect(await client.fetchQuery<string[]>({ queryKey: ["notices"], staleTime: 30_000,
    queryFn: async () => ["network"] })).toEqual(["cached"]);
  source.clear();
  client.clear();
});
