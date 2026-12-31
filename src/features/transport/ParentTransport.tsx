"use client";

import { Bus, ExternalLink, MapPin, MapPinOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/shared/error-state";
import { useFamilyTransport } from "./use-family-transport";

export default function ParentTransport() {
  const { data, isError, refetch } = useFamilyTransport(true);
  if (isError) return <ErrorState title="Unable to load transport" message="Please try again in a moment." onRetry={() => refetch()} retryLabel="Retry" />;
  if (!data) return <p>Loading transport…</p>;
  return (
    <div className="rounded-2xl border bg-card">
      <h2 className="px-5 pt-5 text-lg font-semibold">Transport Location</h2>
      {!data.length && <p className="p-5">No active transport assignments.</p>}
      {data.length > 0 && (
        <div className="p-4 sm:p-5 space-y-2.5">
          {data.map((r) => (
            <div
              key={r.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/60 px-3.5 py-3"
            >
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <div className="size-9 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Bus className="size-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-sm text-foreground truncate">{r.name} · {r.route}</span>
                    <Badge
                      variant="outline"
                      className="rounded-full text-[10px] font-mono font-medium bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 px-2 py-0"
                    >
                      {r.vehicle ?? "No vehicle assigned"}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="rounded-full border-0 bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 text-[10px] font-semibold capitalize px-2 py-0"
                    >
                      {r.last ?? "No trip recorded"}
                    </Badge>
                  </div>

                  {!r.position && (
                    <p className="inline-flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <MapPinOff className="size-3 shrink-0" />
                      Bus location unavailable
                    </p>
                  )}
                </div>
              </div>

              {r.position && (
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={"https://maps.google.com/?q=" + r.position.lat + "," + r.position.lng}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-[#0D9488]/30 bg-[#E6F4F1]/70 hover:bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/40 dark:text-teal-300 text-xs font-semibold transition-colors shrink-0 self-start sm:self-center"
                >
                  <MapPin className="size-3.5" />
                  <span>View position ({new Date(r.position.time).toLocaleTimeString()})</span>
                  <ExternalLink className="size-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
