import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "@/lib/graphql/keys";
import type { RosterRow } from "./columns";

type RosterPage = { items: RosterRow[]; totalItems: number; revision?: string | null };

export function rosterQuery(
  tenantId: string | null,
  userId: string | undefined,
  params: string,
  request: (url: string, options: { signal: AbortSignal }) => Promise<Response>,
) {
  return queryOptions({
    queryKey: [...queryKeys.students, "roster", tenantId, userId, params] as const,
    queryFn: async ({ signal }): Promise<RosterPage> => {
      const res = await request(`/api/student-roster?${params}`, { signal });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Request failed (${res.status})`);
      }
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    refetchOnWindowFocus: query => !query.state.data?.revision ? "always" : false,
    refetchInterval: query => query.state.data?.revision && query.state.status !== "error" ? false : 30_000,
    // Keep the previous page only within the same school and account.
    placeholderData: (page, previous) =>
      previous?.queryKey[2] === tenantId && previous.queryKey[3] === userId ? page : undefined,
  });
}
