import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { queryKeys } from "@/lib/graphql/keys";

// Hold one lightweight request while the list is visible. A revision survives
// navigation and reconnects, so missing a notification never loses a change.
export function useRosterSync(tenant: string | null, user: string | undefined, revision?: string | null) {
  const client = useQueryClient();
  useEffect(() => {
    if (!tenant || !revision) return;
    const key = [...queryKeys.students, "roster", tenant, user];
    const url = `/api/student-roster/changes?since=${encodeURIComponent(revision)}`;
    let controller: AbortController | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function stop() {
      clearTimeout(timer);
      controller?.abort();
      controller = undefined;
    }

    async function refresh() {
      const active = controller;
      await client.invalidateQueries({ queryKey: key });
      // A fast refetch may finish in one render with the same revision.
      if (active && active === controller) timer = setTimeout(watch, 250);
    }

    async function watch() {
      stop();
      if (document.hidden || !navigator.onLine) return;
      const request = new AbortController();
      controller = request;
      const deadline = setTimeout(() => request.abort(), 25_000);
      try {
        const response = await apiFetch(url, {
          signal: request.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Roster notifications unavailable");
        const data = await response.json();
        if (controller !== request) return;
        if (!data.revision) throw new Error("Roster revision unavailable");
        if (data.revision !== revision) {
          // Coalesce bulk updates before refreshing the visible page.
          timer = setTimeout(refresh, 200);
        } else {
          timer = setTimeout(watch, 250);
        }
      } catch {
        if (controller !== request) return;
        // A proxy may reject long requests. Recheck the list without a retry loop.
        timer = setTimeout(refresh, 15_000);
      } finally {
        clearTimeout(deadline);
      }
    }

    void watch();
    document.addEventListener("visibilitychange", watch);
    window.addEventListener("online", watch);
    window.addEventListener("offline", stop);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", watch);
      window.removeEventListener("online", watch);
      window.removeEventListener("offline", stop);
    };
  }, [client, tenant, user, revision]);
}
