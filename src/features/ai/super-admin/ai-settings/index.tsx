"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Sparkles, KeyRound, Building2, Save, Loader2, CheckCircle2, RefreshCw, AlertCircle, Trash2, TriangleAlert } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

interface ProviderRow {
  provider: "google" | "openai" | "anthropic" | "xai" | "groq";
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
  const [deletingProvider, setDeletingProvider] = useState<string | null>(null);
  const [confirmDeleteProvider, setConfirmDeleteProvider] = useState<ProviderRow | null>(null);
  const [providerModels, setProviderModels] = useState<
    Record<string, { id: string; label: string }[]>
  >({});
  const [loadingModels, setLoadingModels] = useState<Record<string, boolean>>({});
  const [modelStatus, setModelStatus] = useState<
    Record<string, { type: "loading" | "success" | "error"; message: string }>
  >({});
  const autoFetchedRef = useRef<Record<string, boolean>>({});
  const apiKeyDebounceRef = useRef<Record<string, number>>({});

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

  const fetchModelsForProvider = useCallback(
    async (provider: string, apiKey?: string, opts?: { silent?: boolean }) => {
      setLoadingModels((prev) => ({ ...prev, [provider]: true }));
      setModelStatus((prev) => ({
        ...prev,
        [provider]: { type: "loading", message: "Fetching available models..." },
      }));
      try {
        const res = await apiFetch(`/api/ai-chat/admin/providers/${provider}/models`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ apiKey: apiKey || "" }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `Failed to fetch models (${res.status})`);
        }
        const list = Array.isArray(data.models) ? data.models : [];
        setProviderModels((prev) => ({ ...prev, [provider]: list }));
        setModelStatus((prev) => ({
          ...prev,
          [provider]: {
            type: "success",
            message: `${list.length} model${list.length === 1 ? "" : "s"} loaded`,
          },
        }));
        if (!opts?.silent) {
          toast.success(`Loaded ${list.length} model${list.length === 1 ? "" : "s"}`);
        }
      } catch (err: any) {
        const msg = err?.message || "Failed to fetch models";
        setModelStatus((prev) => ({
          ...prev,
          [provider]: { type: "error", message: msg },
        }));
        if (!opts?.silent) {
          toast.error(msg);
        }
      } finally {
        setLoadingModels((prev) => ({ ...prev, [provider]: false }));
      }
    },
    []
  );

  useEffect(() => {
    for (const p of providers) {
      if (p.hasKey && !autoFetchedRef.current[p.provider]) {
        autoFetchedRef.current[p.provider] = true;
        fetchModelsForProvider(p.provider, "", { silent: true });
      }
    }
  }, [providers, fetchModelsForProvider]);

  useEffect(() => {
    const timers = apiKeyDebounceRef.current;
    return () => {
      Object.values(timers).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const scheduleAutoFetchModels = useCallback(
    (provider: string, nextApiKey: string) => {
      if (apiKeyDebounceRef.current[provider]) {
        window.clearTimeout(apiKeyDebounceRef.current[provider]);
      }
      const trimmed = nextApiKey.trim();
      if (trimmed.length < 20 || trimmed.includes("•")) return;
      apiKeyDebounceRef.current[provider] = window.setTimeout(() => {
        fetchModelsForProvider(provider, trimmed, { silent: true });
      }, 700);
    },
    [fetchModelsForProvider]
  );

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
      const data = await res.json().catch(() => ({}));
      if (Array.isArray(data.models) && data.models.length > 0) {
        setProviderModels((prev) => ({ ...prev, [row.provider]: data.models }));
      }
      toast.success(`${row.label} settings saved`);
      setProviderDrafts((prev) => {
        const next = { ...prev };
        delete next[row.provider];
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["super-admin-ai-providers"] });
      if (apiKey.trim() || row.hasKey) {
        fetchModelsForProvider(row.provider, apiKey.trim() || undefined, { silent: true });
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to save provider");
    } finally {
      setSavingProvider(null);
    }
  };

  const handleDeleteProviderKey = async (row: ProviderRow) => {
    setDeletingProvider(row.provider);
    try {
      const res = await apiFetch(`/api/ai-chat/admin/providers/${row.provider}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to remove API key");
      }
      toast.success(`${row.label} API key removed`);
      setProviderDrafts((prev) => {
        const next = { ...prev };
        delete next[row.provider];
        return next;
      });
      setProviderModels((prev) => {
        const next = { ...prev };
        delete next[row.provider];
        return next;
      });
      setModelStatus((prev) => {
        const next = { ...prev };
        delete next[row.provider];
        return next;
      });
      delete autoFetchedRef.current[row.provider];
      queryClient.invalidateQueries({ queryKey: ["super-admin-ai-providers"] });
    } catch (err: any) {
      toast.error(err.message || "Failed to remove API key");
    } finally {
      setDeletingProvider(null);
      setConfirmDeleteProvider(null);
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
    <div className="space-y-5 sm:space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
            <Sparkles className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            AI &amp; Token Quotas
          </h1>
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
                  className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3.5 sm:space-y-4 shadow-2xs min-w-0"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold text-foreground">
                          {p.label}
                        </h3>
                        {p.hasKey && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                            <CheckCircle2 className="size-3 shrink-0" />
                            Key saved ({p.maskedKey})
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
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
                        onChange={(e) => {
                          const nextKey = e.target.value;
                          setProviderDrafts((prev) => ({
                            ...prev,
                            [p.provider]: {
                              apiKey: nextKey,
                              model,
                              isEnabled,
                            },
                          }));
                          scheduleAutoFetchModels(p.provider, nextKey);
                        }}
                        placeholder={
                          p.hasKey
                            ? `Saved (${p.maskedKey}) — enter new key to replace`
                            : p.placeholder
                        }
                        className="h-9.5 rounded-full px-3.5 text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-medium text-muted-foreground">
                          Default Model
                        </label>
                        {(apiKey.trim().length > 0 || p.hasKey) && (
                          <button
                            type="button"
                            disabled={Boolean(loadingModels[p.provider])}
                            onClick={() => fetchModelsForProvider(p.provider, apiKey)}
                            aria-label={`Refresh ${p.label} models`}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:text-brand/80 disabled:opacity-50 cursor-pointer"
                          >
                            <RefreshCw
                              className={`size-3 ${loadingModels[p.provider] ? "animate-spin" : ""}`}
                            />
                            {loadingModels[p.provider] ? "Fetching..." : "Refresh"}
                          </button>
                        )}
                      </div>
                      <Select
                        value={model || p.defaultModel}
                        onValueChange={(val) =>
                          setProviderDrafts((prev) => ({
                            ...prev,
                            [p.provider]: {
                              apiKey,
                              model: val,
                              isEnabled,
                            },
                          }))
                        }
                      >
                        <SelectTrigger className="w-full h-9.5 rounded-full px-3.5 text-xs">
                          <SelectValue placeholder={p.defaultModel} />
                        </SelectTrigger>
                        <SelectContent>
                          {!(providerModels[p.provider] ?? []).some(
                            (m) => m.id === (model || p.defaultModel)
                          ) && (
                            <SelectItem value={model || p.defaultModel}>
                              {model || p.defaultModel}
                            </SelectItem>
                          )}
                          {(providerModels[p.provider] ?? []).map((m) => (
                            <SelectItem key={m.id} value={m.id}>
                              {m.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {modelStatus[p.provider] && (
                        <p
                          className={`flex items-center gap-1.5 text-[11px] ${
                            modelStatus[p.provider].type === "error"
                              ? "text-destructive"
                              : modelStatus[p.provider].type === "success"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-muted-foreground"
                          }`}
                        >
                          {modelStatus[p.provider].type === "loading" && (
                            <Loader2 className="size-3 animate-spin shrink-0" />
                          )}
                          {modelStatus[p.provider].type === "success" && (
                            <CheckCircle2 className="size-3 shrink-0" />
                          )}
                          {modelStatus[p.provider].type === "error" && (
                            <AlertCircle className="size-3 shrink-0" />
                          )}
                          <span>{modelStatus[p.provider].message}</span>
                        </p>
                      )}
                    </div>

                    <div className={`pt-1 ${p.hasKey ? "grid grid-cols-2 sm:flex sm:justify-end gap-2" : "flex justify-end"}`}>
                      {p.hasKey && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={deletingProvider === p.provider || savingProvider === p.provider}
                          onClick={() => setConfirmDeleteProvider(p)}
                          className="h-9 rounded-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive gap-1.5 text-xs font-semibold cursor-pointer"
                        >
                          {deletingProvider === p.provider ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="size-3.5" />
                          )}
                          Remove key
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        disabled={savingProvider === p.provider || deletingProvider === p.provider}
                        onClick={() => handleSaveProvider(p)}
                        className={`h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white gap-1.5 text-xs font-semibold cursor-pointer ${!p.hasKey ? "w-full sm:w-auto px-4" : "px-3.5"}`}
                      >
                        {savingProvider === p.provider ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Save className="size-3.5" />
                        )}
                        <span className="truncate">Save {p.label}</span>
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

        <p className="text-xs text-muted-foreground">
          Each school shares one monthly limit across platform and school API keys. Turning AI off blocks chat in both modes.
        </p>

        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-2xs">
          {loadingQuotas ? (
            <div className="flex items-center gap-2 p-6 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Loading school quotas...
            </div>
          ) : (
            <>
              {/* Mobile Rows (< sm) */}
              <div className="sm:hidden divide-y divide-border/60">
                {schools.map((s) => {
                  const draft = quotaDrafts[s.tenantId];
                  const limitStr = draft?.monthlyTokenLimit ?? String(s.monthlyTokenLimit);
                  const isEnabled = draft?.isEnabled ?? s.isEnabled;
                  const limitNum = Number(limitStr) || 0;
                  const pct =
                    limitNum > 0
                      ? Math.min(100, Math.round((s.tokensUsed / limitNum) * 100))
                      : 0;

                  return (
                    <div key={s.tenantId} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-foreground truncate">{s.name}</div>
                          <div className="text-[11px] text-muted-foreground truncate">{s.slug}</div>
                        </div>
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
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-medium text-foreground tabular-nums">
                            {s.tokensUsed.toLocaleString()} tokens
                          </span>
                          <span className="text-muted-foreground tabular-nums">
                            {s.requestCount} reqs ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              pct >= 90 ? "bg-rose-500" : "bg-[#0D9488]"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={limitStr}
                          onChange={(e) =>
                            setQuotaDrafts((prev) => ({
                              ...prev,
                              [s.tenantId]: {
                                monthlyTokenLimit: e.target.value.replace(/\D/g, ""),
                                isEnabled,
                              },
                            }))
                          }
                          placeholder="Monthly token limit"
                          className="h-9 flex-1 rounded-full px-3.5 text-xs tabular-nums"
                        />
                        <Button
                          type="button"
                          size="sm"
                          disabled={savingQuota === s.tenantId}
                          onClick={() => handleSaveQuota(s)}
                          className="h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 gap-1.5 text-xs font-semibold shrink-0 cursor-pointer"
                        >
                          {savingQuota === s.tenantId ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Save className="size-3.5" />
                          )}
                          Save
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table (>= sm) */}
              <div className="hidden sm:block overflow-x-auto">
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
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={limitStr}
                            onChange={(e) =>
                              setQuotaDrafts((prev) => ({
                                ...prev,
                                [s.tenantId]: {
                                  monthlyTokenLimit: e.target.value.replace(/\D/g, ""),
                                  isEnabled,
                                },
                              }))
                            }
                            className="h-8 rounded-full px-3 text-xs tabular-nums"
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
            </>
          )}
        </div>
      </div>

      <AlertDialog
        open={Boolean(confirmDeleteProvider)}
        onOpenChange={(open) => {
          if (!open && !deletingProvider) setConfirmDeleteProvider(null);
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive dark:bg-destructive/20 mb-1">
              <TriangleAlert className="size-5" />
            </div>
            <AlertDialogTitle>
              Remove {confirmDeleteProvider?.label} API key?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the saved API key and disable{" "}
              <span className="font-medium text-foreground">
                {confirmDeleteProvider?.label}
              </span>{" "}
              for all schools until a new key is added.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(deletingProvider)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={Boolean(deletingProvider)}
              onClick={(e) => {
                e.preventDefault();
                if (confirmDeleteProvider) {
                  handleDeleteProviderKey(confirmDeleteProvider);
                }
              }}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              {deletingProvider ? (
                <>
                  <Loader2 className="size-3.5 animate-spin mr-1.5" />
                  Removing...
                </>
              ) : (
                "Remove key"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
