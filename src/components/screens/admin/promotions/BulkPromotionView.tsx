"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PromotionsHub } from "./PromotionsHub";
import { PromotionWizard } from "./PromotionWizard";
import { findRun, usePromotionRuns } from "./use-promotion-runs";

export function BulkPromotionView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data, isLoading } = usePromotionRuns();

  const wizard = searchParams.get("action") === "new";
  const runId = searchParams.get("run");
  const run = wizard ? findRun(data.items, runId) : null;

  if (!wizard) {
    return (
      <PromotionsHub
        onNew={() => {
          const params = new URLSearchParams(searchParams.toString());
          params.set("action", "new");
          params.delete("run");
          router.push(`${pathname}?${params.toString()}`, { scroll: false });
        }}
        onOpenRun={(r) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set("action", "new");
          params.set("run", r.id);
          router.push(`${pathname}?${params.toString()}`, { scroll: false });
        }}
      />
    );
  }

  if (runId && !run && isLoading) return null;

  return (
    <PromotionWizard
      key={run?.id ?? "new"}
      run={run}
      onExit={() => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("action");
        params.delete("run");
        const q = params.toString();
        router.push(q ? `${pathname}?${q}` : pathname, { scroll: false });
      }}
    />
  );
}
