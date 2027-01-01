"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Building2, FileText, RotateCw, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { HighlightText } from "@/components/shared/highlight-text";
import { useModulePermissions } from "@/features/identity/hooks/use-permissions";
import { apiFetch } from "@/lib/api";

type School = { id: string; name: string; slug: string; enabled: boolean };
const key = ["tenants", "fee-pdfs"] as const;
const path = "/api/tenants/fee-pdfs";

export default function FeePdfSettings() {
  const { canEdit } = useModulePermissions("tenants");
  const [search, setSearch] = useState("");
  const client = useQueryClient();
  const schools = useQuery({
    queryKey: key,
    queryFn: async (): Promise<School[]> => {
      const response = await apiFetch(path, { cache: "no-store" });
      if (!response.ok) throw new Error();
      return response.json();
    },
    refetchOnMount: "always",
  });
  const update = useMutation({
    mutationFn: async ({ id, enabled }: School) => {
      const response = await apiFetch(path + "/" + encodeURIComponent(id), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
      });
      if (!response.ok) throw new Error();
    },
    onSuccess: (_, school) => {
      client.setQueryData<School[]>(key, (list) =>
        list?.map((s) => (s.id === school.id ? school : s)),
      );
      toast.success(
        `Receipt PDFs set to ${school.enabled ? "automatic" : "on demand"} for ${school.name}`,
      );
    },
    onError: () => toast.error("Could not save the setting. Please retry."),
  });

  const query = search.trim().toLowerCase();
  const rows = schools.data?.filter((s) =>
    (s.name + " " + s.slug).toLowerCase().includes(query),
  );
  const enabledCount = schools.data?.filter((s) => s.enabled).length ?? 0;
  const totalCount = schools.data?.length ?? 0;

  return (
    <section className="w-full space-y-4 sm:space-y-5">
      {/* Header Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            <div className="size-10 sm:size-11 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center shrink-0">
              <FileText className="size-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground leading-tight">
                Receipt PDF generation
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                Automatic creates a receipt PDF after each new payment. On demand creates it on the
                first view or download. Both modes keep existing PDFs available. Older receipts and
                invoices are generated on demand.
              </p>
            </div>
          </div>

          {schools.data && (
            <Badge
              variant="outline"
              className="self-start shrink-0 rounded-full border-brand/25 bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 px-3 py-1 text-xs font-semibold tabular-nums"
            >
              {enabledCount} of {totalCount} automatic
            </Badge>
          )}
        </div>
      </div>

      {/* Schools List Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              className="h-9 pl-9.5 pr-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs shadow-2xs focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
              aria-label="Search schools"
              placeholder="Search by school or slug..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search.length > 0 && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 size-5 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="size-3.5" strokeWidth={2.5} />
              </button>
            )}
          </div>

          {schools.data && (
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {rows?.length ?? 0} {(rows?.length ?? 0) === 1 ? "school" : "schools"} shown
            </span>
          )}
        </div>

        {/* Body */}
        {schools.isPending ? (
          <div className="p-4 sm:p-5 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-3 py-2">
                <div className="flex items-center gap-3 flex-1">
                  <Skeleton className="size-9 rounded-full shrink-0" />
                  <div className="space-y-1.5 flex-1 max-w-xs">
                    <Skeleton className="h-4 w-40 rounded" />
                    <Skeleton className="h-3 w-24 rounded" />
                  </div>
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        ) : schools.isError ? (
          <div className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-rose-200/80 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-3 text-sm">
              <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300 min-w-0">
                <AlertCircle className="size-4 shrink-0" />
                <span className="font-medium">Could not load schools.</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => schools.refetch()}
                className="self-start sm:self-center h-8 rounded-full px-3.5 text-xs font-semibold border-rose-200 dark:border-rose-800 bg-white dark:bg-zinc-900 shrink-0 cursor-pointer"
              >
                <RotateCw className="size-3.5 mr-1.5" />
                Retry
              </Button>
            </div>
          </div>
        ) : !rows?.length ? (
          <div className="py-12 px-4 text-center text-muted-foreground">
            <Building2 className="size-10 mx-auto mb-2.5 opacity-25" />
            <p className="text-sm font-medium text-foreground">No schools found</p>
            <p className="text-xs mt-1">
              {search ? `No schools match "${search}".` : "Registered schools will appear here."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
            {rows.map((s) => {
              const saving = update.isPending && update.variables?.id === s.id;
              return (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-9 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 flex items-center justify-center shrink-0">
                      <Building2 className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        <HighlightText text={s.name} query={search} />
                      </p>
                      <p className="text-xs font-mono text-muted-foreground truncate">
                        <HighlightText text={s.slug} query={search} />
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
                    <Badge
                      variant="outline"
                      className={`rounded-full border-0 text-[11px] font-semibold px-2.5 py-0.5 ${
                        s.enabled
                          ? "bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300"
                          : "bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400"
                      }`}
                    >
                      {saving ? "Saving…" : s.enabled ? "Automatic" : "On demand"}
                    </Badge>
                    <Switch
                      aria-label={`Automatic receipt PDFs for ${s.name} (${s.slug})`}
                      checked={s.enabled}
                      disabled={!canEdit || update.isPending}
                      onCheckedChange={(enabled) => update.mutate({ ...s, enabled })}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
