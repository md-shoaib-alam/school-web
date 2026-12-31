import { expect, test } from "bun:test";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { queryKeys } from "@/lib/graphql/keys";
import { rosterQuery } from "./roster-query";

test("a fresh roster remount reuses the page until a student write invalidates it", async () => {
  const client = new QueryClient();
  let requests = 0;
  const options = rosterQuery("school", "admin", "page=1", async (url, { signal }) => {
    expect(url).toBe("/api/student-roster?page=1");
    expect(signal.aborted).toBe(false);
    return Response.json({ items: [], totalItems: ++requests });
  });
  await client.fetchQuery(options);
  const observer = new QueryObserver(client, options);
  const unsubscribe = observer.subscribe(() => {});
  try {
    expect(observer.getCurrentResult().isPending).toBe(false);
    expect(observer.getCurrentResult().isFetching).toBe(false);
    expect(requests).toBe(1);
    await client.invalidateQueries({ queryKey: queryKeys.students });
    expect(observer.getCurrentResult().data?.totalItems).toBe(2);
  } finally {
    unsubscribe();
    client.clear();
  }
});

test("previous roster data follows pagination only within the same school and account", () => {
  const client = new QueryClient();
  const options = (school: string, user: string, page: number) => ({
    ...rosterQuery(school, user, `page=${page}`, async () => Response.json({})),
    enabled: false,
  });
  const first = options("school", "admin", 1);
  client.setQueryData(first.queryKey, { items: [], totalItems: 42 });
  const observer = new QueryObserver(client, first);
  observer.setOptions(options("school", "admin", 2));
  expect(observer.getCurrentResult().isPlaceholderData).toBe(true);
  expect(observer.getCurrentResult().data?.totalItems).toBe(42);
  observer.setOptions(options("other", "admin", 2));
  expect(observer.getCurrentResult().data).toBeUndefined();
  observer.setOptions(options("school", "other", 2));
  expect(observer.getCurrentResult().data).toBeUndefined();
  client.clear();
});

test("a remote refresh marks all pages for the current account, leaving other caches alone", async () => {
  const client = new QueryClient();
  const options = (tenant: string, user: string, page: number) =>
    rosterQuery(tenant, user, `page=${page}`, async () => Response.json({ items: [], totalItems: 0, revision: "one" }));
  const pages = [
    options("school", "admin", 1), options("school", "admin", 2),
    options("other", "admin", 1), options("school", "other", 1),
  ];
  try {
    await Promise.all(pages.map(page => client.fetchQuery(page)));
    await client.invalidateQueries({ queryKey: [...queryKeys.students, "roster", "school", "admin"] });
    expect(pages.map(page => client.getQueryState(page.queryKey)?.isInvalidated)).toEqual([true, true, false, false]);
  } finally {
    client.clear();
  }
});
