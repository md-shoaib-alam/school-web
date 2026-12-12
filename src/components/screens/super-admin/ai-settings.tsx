"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Sparkles, KeyRound, Building2, Save, Loader2, CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface ProviderRow {
  provider: "google" | "openai" | "anthropic" | "xai";
  label: string;
  placeholder: string;
  model: string;
  defaultModel: string;
  isEnabled: boolean;
  hasKey: boolean;
  maskedKey: string;
}

interface SchoolQuotaRow {
  tenantId: string;
  name: string;
  slug: string;
  monthlyTokenLimit: number;
  isEnabled: boolean;
  tokensUsed: number;
  requestCount: number;
}

export function SuperAdminAiSettings() {
  const queryClient = useQueryClient();
  const [providerDrafts, setProviderDrafts] = useState<
    Record<string, { apiKey: string; model: string; isEnabled: boolean }>
  >({});
  const [savingProvider, setSavingProvider] = useState<string | null>(null);

  const [quotaDrafts, setQuotaDrafts] = useState<
    Record<string, { monthlyTokenLimit: string; isEnabled: boolean }>
  >({});
  const [savingQuota, setSavingQuota] = useState<string | null>(null);

  const { data: providersData, isLoading: loadingProviders } = useQuery<{
    providers: ProviderRow[];
  }>({
    queryKey: ["super-admin-ai-providers"],
    queryFn: async () => {
      const res = await apiFetch("/api/ai-chat/admin/providers");
      if (!res.ok) return { providers: [] };
      return res.json();
    },
  });

  const { data: quotasData, isLoading: loadingQuotas } = useQuery<{
    month: string;
    schools: SchoolQuotaRow[];
  }>({
    queryKey: ["super-admin-ai-quotas"],
    queryFn: async () => {
      const res = await apiFetch("/api/ai-chat/admin/quotas");
      if (!res.ok) return { month: "", schools: [] };
      return res.json();
    },
  });

  const providers = providersData?.providers ?? [];
  const schools = quotasData?.schools ?? [];

  const handleSaveProvider = async (row: ProviderRow) => {
    const draft = providerDrafts[row.provider];
    const apiKey = draft?.apiKey ?? "";
    const model = draft?.model ?? row.model;
    const isEnabled = draft?.isEnabled ?? row.isEnabled;

    setSavingProvider(row.provider);
    try {
      const res = await apiFetch(`/api/ai-chat/admin/providers/${row.provider}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, model, isEnabled }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save provider");
      }
      toast.success(`${row.label} settings saved`);
      setProviderDrafts((prev) => {
        const next = { ...prev };
        delete next[row.provider];
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["super-admin-ai-providers"] });
    } catch (err: any) {
      toast.error(err.message || "Failed to save provider");
    } finally {
      setSavingProvider(null);
    }
  };

  const handleSaveQuota = async (row: SchoolQuotaRow) => {
    const draft = quotaDrafts[row.tenantId];
    const monthlyTokenLimit = Number(
      draft?.monthlyTokenLimit ?? row.monthlyTokenLimit
    );
    const isEnabled = draft?.isEnabled ?? row.isEnabled;

    if (Number.isNaN(monthlyTokenLimit) || monthlyTokenLimit < 0) {
      toast.error("Please enter a valid token limit");
      return;
    }

    setSavingQuota(row.tenantId);
    try {
      const res = await apiFetch(`/api/ai-chat/admin/quotas/${row.tenantId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthlyTokenLimit, isEnabled }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to update school quota");
      }
      toast.success(`Updated monthly AI quota for ${row.name}`);
      queryClient.invalidateQueries({ queryKey: ["super-admin-ai-quotas"] });
    } catch (err: any) {
      toast.error(err.message || "Failed to update school quota");
    } finally {
      setSavingQuota(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2.5">
          <div className="grid size-9 place-items-center rounded-xl bg-brand/10 text-brand">
            <Sparkles className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              AI Providers & Token Quotas
            </h1>
            <p className="text-xs text-muted-foreground">
              Configure platform API keys (Google Gemini, ChatGPT, Claude, Grok) and manage monthly token limits per school.
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: AI Provider APIs */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="size-4 text-brand" />
          <h2 className="text-base font-semibold text-foreground">
            Platform AI Provider APIs
          </h2>
        </div>

        {loadingProviders ? (
          <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading providers...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {providers.map((p) => {
              const draft = providerDrafts[p.provider];
              const isEnabled = draft?.isEnabled ?? p.isEnabled;
              const model = draft?.model ?? p.model;
              const apiKey = draft?.apiKey ?? "";

              return (
                <div
                  key={p.provider}
                  className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-foreground">
                          {p.label}
                        </h3>
                        {p.hasKey && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="size-3" />
                            Key saved ({p.maskedKey})
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Default model: {p.defaultModel}
                      </p>
                    </div>
                    <Switch
                      checked={isEnabled}
                      onCheckedChange={(checked) =>
                        setProviderDrafts((prev) => ({
                          ...prev,
                          [p.provider]: {
                            apiKey,
                            model,
                            isEnabled: checked,
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-muted-foreground">
                        API Key
                      </label>
                      <Input
                        type="password"
                        value={apiKey}
                        onChange={(e) =>
                          setProviderDrafts((prev) => ({
                            ...prev,
                            [p.provider]: {
                              apiKey: e.target.value,
                              model,
                              isEnabled,
                            },
                          }))
                        }
                        placeholder={
                          p.hasKey
                            ? `Saved (${p.maskedKey}) — enter new key to replace`
                            : p.placeholder
                        }
                        className="h-9 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-muted-foreground">
                        Model
                      </label>
                      <Input
                        type="text"
                        value={model}
                        onChange={(e) =>
                          setProviderDrafts((prev) => ({
                            ...prev,
                            [p.provider]: {
                              apiKey,
                              model: e.target.value,
                              isEnabled,
                            },
                          }))
                        }
                        placeholder={p.defaultModel}
                        className="h-9 rounded-xl text-xs"
                      />
                    </div>

                    <div className="flex justify-end pt-1">
                      <Button
                        type="button"
                        size="sm"
                        disabled={savingProvider === p.provider}
                        onClick={() => handleSaveProvider(p)}
                        className="rounded-xl bg-brand hover:bg-brand/90 text-brand-foreground gap-1.5"
                      >
                        {savingProvider === p.provider ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Save className="size-3.5" />
                        )}
                        Save {p.label}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Per-School Monthly Token Quotas */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="size-4 text-brand" />
            <h2 className="text-base font-semibold text-foreground">
              School Monthly Token Limits {quotasData?.month ? `(${quotasData.month})` : ""}
            </h2>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-2xs">
          {loadingQuotas ? (
            <div className="flex items-center gap-2 p-6 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Loading school quotas...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-5 py-3.5">School</th>
                    <th className="px-4 py-3.5">This Month Usage</th>
                    <th className="px-4 py-3.5">Monthly Token Limit</th>
                    <th className="px-4 py-3.5 text-center">AI Enabled</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 text-xs">
                  {schools.map((s) => {
                    const draft = quotaDrafts[s.tenantId];
                    const limitStr =
                      draft?.monthlyTokenLimit ?? String(s.monthlyTokenLimit);
                    const isEnabled = draft?.isEnabled ?? s.isEnabled;
                    const limitNum = Number(limitStr) || 0;
                    const pct =
                      limitNum > 0
                        ? Math.min(100, Math.round((s.tokensUsed / limitNum) * 100))
                        : 0;

                    return (
                      <tr key={s.tenantId} className="hover:bg-muted/20">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-foreground">
                            {s.name}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {s.slug}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 min-w-[200px]">
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="font-medium text-foreground">
                              {s.tokensUsed.toLocaleString()} tokens
                            </span>
                            <span className="text-muted-foreground">
                              {s.requestCount} reqs ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                pct >= 90 ? "bg-rose-500" : "bg-brand"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3.5 w-[180px]">
                          <Input
                            type="number"
                            min={0}
                            step={10000}
                            value={limitStr}
                            onChange={(e) =>
                              setQuotaDrafts((prev) => ({
                                ...prev,
                                [s.tenantId]: {
                                  monthlyTokenLimit: e.target.value,
                                  isEnabled,
                                },
                              }))
                            }
                            className="h-8 rounded-lg text-xs"
                          />
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <Switch
                            checked={isEnabled}
                            onCheckedChange={(checked) =>
                              setQuotaDrafts((prev) => ({
                                ...prev,
                                [s.tenantId]: {
                                  monthlyTokenLimit: limitStr,
                                  isEnabled: checked,
                                },
                              }))
                            }
                          />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={savingQuota === s.tenantId}
                            onClick={() => handleSaveQuota(s)}
                            className="h-8 rounded-xl gap-1.5 text-xs"
                          >
                            {savingQuota === s.tenantId ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Save className="size-3.5" />
                            )}
                            Save
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
