"use client";

import { useCallback, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Settings, Loader2, Eye, EyeOff, Save, RefreshCw } from "lucide-react";
import { ClaudeMark, GrokMark, ChatGPTMark } from "../ai-connect/AIChatShowcase";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface TenantProviderConfig {
  provider: string;
  label: string;
  placeholder: string;
  model: string;
  defaultModel: string;
  isEnabled: boolean;
  hasKey: boolean;
  maskedKey: string;
  updatedAt: string | null;
}

interface AiSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenantId: string | null;
  showActionButtons: boolean;
  onToggleActionButtons: (enabled: boolean) => void;
}

export function AiSettingsDialog({
  open,
  onOpenChange,
  tenantId,
  showActionButtons,
  onToggleActionButtons,
}: AiSettingsDialogProps) {
  const queryClient = useQueryClient();
  const [selectedProvider, setSelectedProvider] = useState<string>("google");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [modelInput, setModelInput] = useState("");
  const [enabledInput, setEnabledInput] = useState(true);
  const [showKey, setShowKey] = useState(false);
  const [savingMode, setSavingMode] = useState(false);
  const [savingKey, setSavingKey] = useState(false);
  const [providerModels, setProviderModels] = useState<Record<string, { id: string; label: string }[]>>({});
  const [loadingModels, setLoadingModels] = useState<Record<string, boolean>>({});

  const { data, isLoading } = useQuery<{
    useOwnKey: boolean;
    providers: TenantProviderConfig[];
  }>({
    queryKey: ["ai-chat-tenant-config", tenantId],
    enabled: Boolean(open && tenantId),
    queryFn: async () => {
      const res = await apiFetch("/api/ai-chat/tenant-config");
      if (!res.ok) throw new Error("Failed to load AI settings");
      return res.json();
    },
  });

  const useOwnKey = data?.useOwnKey ?? false;
  const providers = data?.providers ?? [];
  const activeConfig = providers.find((p) => p.provider === selectedProvider) || providers[0];

  const fetchModelsForProvider = useCallback(
    async (provider: string, apiKey?: string, opts?: { silent?: boolean }) => {
      setLoadingModels((prev) => ({ ...prev, [provider]: true }));
      try {
        const res = await apiFetch(`/api/ai-chat/tenant-config/providers/${provider}/models`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ apiKey: apiKey || "" }),
        });
        const resData = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(resData.error || `Failed to fetch models (${res.status})`);
        }
        const list = Array.isArray(resData.models) ? resData.models : [];
        setProviderModels((prev) => ({ ...prev, [provider]: list }));
        if (!opts?.silent) {
          toast.success(`Loaded ${list.length} model${list.length === 1 ? "" : "s"}`);
        }
      } catch (err: any) {
        if (!opts?.silent) {
          toast.error(err?.message || "Failed to fetch models");
        }
      } finally {
        setLoadingModels((prev) => ({ ...prev, [provider]: false }));
      }
    },
    [],
  );

  useEffect(() => {
    if (!activeConfig) return;
    setSelectedProvider(activeConfig.provider);
    setModelInput(activeConfig.model || activeConfig.defaultModel || "");
    setEnabledInput(activeConfig.hasKey ? activeConfig.isEnabled : true);
    setApiKeyInput("");
    setShowKey(false);
    if (open && activeConfig.hasKey && !(providerModels[activeConfig.provider]?.length)) {
      fetchModelsForProvider(activeConfig.provider, undefined, { silent: true });
    }
  }, [open, activeConfig?.provider, activeConfig?.model, activeConfig?.isEnabled, activeConfig?.hasKey]);

  useEffect(() => {
    if (!open || !activeConfig) return;
    const trimmed = apiKeyInput.trim();
    if (trimmed.length < 20 || trimmed.includes("•")) return;
    const timer = window.setTimeout(() => {
      fetchModelsForProvider(activeConfig.provider, trimmed, { silent: true });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [open, apiKeyInput, activeConfig?.provider]);

  const handleToggleMode = async (nextOwnKey: boolean) => {
    setSavingMode(true);
    try {
      const res = await apiFetch("/api/ai-chat/tenant-config/mode", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ useOwnKey: nextOwnKey }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to update key mode");
      }
      toast.success(nextOwnKey ? "Switched to your school's API key" : "Switched to company API key");
      queryClient.invalidateQueries({ queryKey: ["ai-chat-tenant-config", tenantId] });
      queryClient.invalidateQueries({ queryKey: ["ai-chat-status", tenantId] });
    } catch (err: any) {
      toast.error(err?.message || "Failed to update key mode");
    } finally {
      setSavingMode(false);
    }
  };

  const handleSaveProvider = async () => {
    if (!activeConfig) return;
    const savedKey = apiKeyInput.trim();
    setSavingKey(true);
    try {
      const res = await apiFetch(`/api/ai-chat/tenant-config/providers/${activeConfig.provider}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: savedKey || undefined,
          model: modelInput.trim() || activeConfig.defaultModel,
          isEnabled: enabledInput,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save API key");
      }
      toast.success(`${activeConfig.label} key saved`);
      setApiKeyInput("");
      setShowKey(false);
      queryClient.invalidateQueries({ queryKey: ["ai-chat-tenant-config", tenantId] });
      queryClient.invalidateQueries({ queryKey: ["ai-chat-status", tenantId] });
      fetchModelsForProvider(activeConfig.provider, savedKey || undefined, { silent: true });
    } catch (err: any) {
      toast.error(err?.message || "Failed to save API key");
    } finally {
      setSavingKey(false);
    }
  };

  const renderProviderIcon = (provider: string) => {
    switch (provider) {
      case "google":
        return (
          <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
            <defs>
              <linearGradient id="gemini-settings-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4285F4" />
                <stop offset="35%" stopColor="#9B72CB" />
                <stop offset="70%" stopColor="#D96570" />
                <stop offset="100%" stopColor="#F4B400" />
              </linearGradient>
            </defs>
            <path
              d="M12 2a10 10 0 0 0 2.5 7.5A10 10 0 0 0 22 12a10 10 0 0 0-7.5 2.5A10 10 0 0 0 12 22a10 10 0 0 0-2.5-7.5A10 10 0 0 0 2 12a10 10 0 0 0 7.5-2.5A10 10 0 0 0 12 2z"
              fill="url(#gemini-settings-grad)"
            />
          </svg>
        );
      case "openai":
        return <ChatGPTMark size={16} fill="currentColor" />;
      case "anthropic":
        return <ClaudeMark size={16} />;
      case "xai":
        return <GrokMark size={15} color="currentColor" />;
      case "groq":
        return (
          <svg className="size-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3a9 9 0 1 0 9 9h-3a6 6 0 1 1-6-6V3z"
              fill="#F55036"
            />
            <circle cx="12" cy="12" r="2.5" fill="#F55036" />
          </svg>
        );
      default:
        return <KeyRound className="size-4" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-3xl p-6 max-h-[88vh] flex flex-col">
        <DialogHeader className="space-y-1.5">
          <DialogTitle className="flex items-center gap-2.5 text-base font-bold">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300">
              <Settings className="size-4" />
            </span>
            AI Settings
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed pl-10.5">
            Switch between the Company API key and your school&apos;s own API key.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-3.5 py-2 pr-0.5">
          {/* Quick-action buttons preference */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50 p-3.5">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground">
                Show quick-action buttons
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                Show portal navigation buttons on AI replies (only for permitted modules).
              </p>
            </div>
            <Switch
              checked={showActionButtons}
              onCheckedChange={onToggleActionButtons}
              aria-label="Show quick-action buttons"
            />
          </div>

          {/* Company Key vs Own API Key Toggle */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50 p-3.5 space-y-3.5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 text-[#0D9488] dark:text-teal-300 mt-0.5">
                  <KeyRound className="size-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">
                    Use Own API Key
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                    {useOwnKey
                      ? "Active: Your school's own API key (company token limit bypassed)."
                      : "Active: Company API key (uses your school's monthly token quota)."}
                  </p>
                </div>
              </div>
              <Switch
                checked={useOwnKey}
                onCheckedChange={handleToggleMode}
                disabled={savingMode || isLoading}
                className="data-[state=checked]:bg-[#0D9488]"
                aria-label="Use Own API Key"
              />
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-6 gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-[#0D9488]" />
                Loading API settings...
              </div>
            ) : providers.length > 0 ? (
              <div className="space-y-3 pt-2 border-t border-slate-200/70 dark:border-zinc-800">
                {/* Provider selector icon pills (expand on hover) */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {providers.map((p) => {
                    const selected = p.provider === activeConfig?.provider;
                    return (
                      <button
                        key={p.provider}
                        type="button"
                        onClick={() => setSelectedProvider(p.provider)}
                        title={p.label}
                        aria-label={p.label}
                        className={`group relative inline-flex items-center h-9 px-2.5 rounded-full text-xs font-medium border transition-all duration-200 cursor-pointer ${
                          selected
                            ? "border-[#0D9488]/60 bg-[#E6F4F1] text-[#0D9488] dark:border-teal-700 dark:bg-teal-950/60 dark:text-teal-300 shadow-2xs"
                            : "border-slate-200/80 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:border-[#0D9488]/40 hover:bg-slate-50 dark:hover:bg-zinc-800"
                        }`}
                      >
                        <span className="relative flex size-4 items-center justify-center shrink-0">
                          {renderProviderIcon(p.provider)}
                          {p.hasKey && p.isEnabled && (
                            <span
                              className="absolute -top-1 -right-1 size-2 rounded-full bg-[#0D9488] ring-2 ring-white dark:ring-zinc-900"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="overflow-hidden whitespace-nowrap max-w-0 opacity-0 transition-all duration-200 ease-out group-hover:max-w-[140px] group-hover:opacity-100 group-hover:pl-2 group-focus-visible:max-w-[140px] group-focus-visible:opacity-100 group-focus-visible:pl-2">
                          {p.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeConfig && (
                  <div className="space-y-3 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-foreground">{activeConfig.label}</p>
                        {activeConfig.hasKey && (
                          <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                            Saved: {activeConfig.maskedKey}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-muted-foreground font-medium">
                          {enabledInput ? "Enabled" : "Disabled"}
                        </span>
                        <Switch
                          checked={enabledInput}
                          onCheckedChange={setEnabledInput}
                          className="data-[state=checked]:bg-[#0D9488]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-semibold text-muted-foreground">
                        {activeConfig.hasKey ? "Replace API Key (optional)" : "API Key"}
                      </Label>
                      <div className="relative">
                        <Input
                          type={showKey ? "text" : "password"}
                          value={apiKeyInput}
                          onChange={(e) => setApiKeyInput(e.target.value)}
                          placeholder={activeConfig.hasKey ? "Leave blank to keep saved key" : activeConfig.placeholder}
                          className="h-9 rounded-full pr-9 text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setShowKey((v) => !v)}
                          aria-label={showKey ? "Hide API key" : "Show API key"}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-foreground cursor-pointer"
                        >
                          {showKey ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Label className="text-[11px] font-semibold text-muted-foreground">
                          Model
                        </Label>
                        {(apiKeyInput.trim().length > 0 || activeConfig.hasKey) && (
                          <button
                            type="button"
                            disabled={Boolean(loadingModels[activeConfig.provider])}
                            onClick={() => fetchModelsForProvider(activeConfig.provider, apiKeyInput)}
                            aria-label={`Refresh ${activeConfig.label} models`}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D9488] hover:text-[#0F766E] dark:text-teal-300 disabled:opacity-50 cursor-pointer"
                          >
                            <RefreshCw
                              className={`size-3 ${loadingModels[activeConfig.provider] ? "animate-spin" : ""}`}
                            />
                            {loadingModels[activeConfig.provider] ? "Fetching..." : "Refresh"}
                          </button>
                        )}
                      </div>

                      <Select
                        value={modelInput || activeConfig.defaultModel}
                        onValueChange={setModelInput}
                      >
                        <SelectTrigger className="w-full h-9 rounded-full text-xs font-mono px-3.5">
                          <SelectValue placeholder={activeConfig.defaultModel} />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl p-1 max-h-60">
                          {!(providerModels[activeConfig.provider] ?? []).some(
                            (m) => m.id === (modelInput || activeConfig.defaultModel),
                          ) && (
                            <SelectItem
                              value={modelInput || activeConfig.defaultModel}
                              className="rounded-xl text-xs font-mono"
                            >
                              {modelInput || activeConfig.defaultModel}
                            </SelectItem>
                          )}
                          {(providerModels[activeConfig.provider] ?? []).map((m) => (
                            <SelectItem key={m.id} value={m.id} className="rounded-xl text-xs font-mono">
                              {m.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      type="button"
                      onClick={handleSaveProvider}
                      disabled={savingKey || (!activeConfig.hasKey && !apiKeyInput.trim() && enabledInput)}
                      className="w-full h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold gap-1.5 shadow-2xs cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 disabled:opacity-100"
                    >
                      {savingKey ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Save className="size-3.5" />
                      )}
                      {savingKey ? "Saving..." : `Save ${activeConfig.label} Key`}
                    </Button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>

        <DialogFooter className="pt-2 border-t border-slate-100 dark:border-zinc-800">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-9 rounded-full px-5 text-xs font-semibold border-slate-200/90 dark:border-zinc-700 cursor-pointer"
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
