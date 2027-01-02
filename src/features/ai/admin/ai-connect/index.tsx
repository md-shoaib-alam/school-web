"use client";

import { copyToClipboard } from "@/lib/clipboard";
import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Radio,
  MessageSquare,
  ShieldCheck,
  Zap,
  Activity,
  Search,
  KeyRound,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Plus,
  Loader2,
  ShieldAlert,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import AIChatShowcase, { ClaudeMark, GrokMark, ChatGPTMark } from "./AIChatShowcase";
import { API_BASE, apiFetch } from "@/lib/api";
import { env } from "@/lib/env";
import { useAppStore } from "@/store/use-app-store";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

type TimeRange = "7" | "30" | "90";

interface McpPermissionModuleMeta {
  module: string;
  label: string;
  description: string;
}

interface AiConnectKeyItem {
  id: string;
  provider: string;
  providerLabel: string;
  label: string;
  userName: string;
  keyPrefix: string;
  status: "active" | "revoked" | string;
  permissions?: Record<string, string[]> | null;
  callCount: number;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

interface AiConnectLogItem {
  id: string;
  keyId?: string | null;
  provider: string;
  keyLabel: string;
  userName: string;
  method: string;
  module: string | null;
  question: string | null;
  rowCount: number | null;
  durationMs: number;
  status: "success" | "blocked" | "error" | string;
  blockReason: string | null;
  createdAt: string;
}

interface AiConnectOverviewResponse {
  days: number;
  kpis: {
    connectedAis: number;
    totalKeys: number;
    providerNames: string[];
    questionsCount: number;
    prevQuestionsCount: number;
    answeredCount: number;
    blockedCount: number;
    cleanRatePct: number | null;
    avgResponseMs: number;
    mutationsCount: number;
  };
  activitySeries: Array<{
    date: string;
    label: string;
    answered: number;
    blocked: number;
  }>;
  topicMix: Array<{
    method: string;
    module: string;
    count: number;
    percentage: number;
  }>;
  connectedKeys: AiConnectKeyItem[];
  permissionModules?: McpPermissionModuleMeta[];
  guardrails: {
    blockedCount: number;
    recentBlocked: Array<{
      id: string;
      method: string;
      provider: string;
      keyLabel: string;
      blockReason: string;
      createdAt: string;
    }>;
  };
  recentCalls: AiConnectLogItem[];
  lastActivityAt: string | null;
}

const PROVIDER_OPTIONS = [
  { id: "claude", label: "Claude · Anthropic", short: "Claude" },
  { id: "chatgpt", label: "ChatGPT · OpenAI", short: "ChatGPT" },
  { id: "gemini", label: "Gemini · Google", short: "Gemini" },
  { id: "grok", label: "Grok · xAI", short: "Grok" },
  { id: "custom", label: "Custom MCP Client", short: "AI assistant" },
] as const;

const SUGGESTED_PROMPTS = [
  "Which students have pending fees over ₹10,000?",
  "Show me this month's fee collection summary.",
  "List students with birthdays this week.",
];

function ProviderBadge({
  provider,
  size = 18,
  inline = false,
}: {
  provider: string;
  size?: number;
  inline?: boolean;
}) {
  if (inline) {
    if (provider === "claude") return <ClaudeMark size={size} />;
    if (provider === "chatgpt") return <ChatGPTMark size={size} fill="currentColor" />;
    if (provider === "grok") return <GrokMark size={size} color="currentColor" />;
    if (provider === "gemini") {
      return <img src="/icons/gemini-sparkle.svg" alt="Gemini" className="size-3.5 object-contain shrink-0" />;
    }
    return <KeyRound className="size-3.5 shrink-0" />;
  }
  if (provider === "claude") {
    return (
      <div className="size-9 rounded-lg bg-orange-50 dark:bg-orange-950/40 border border-orange-200/70 dark:border-orange-800 flex items-center justify-center shrink-0">
        <ClaudeMark size={size} />
      </div>
    );
  }
  if (provider === "chatgpt") {
    return (
      <div className="size-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-900 dark:text-white shrink-0">
        <ChatGPTMark size={size} fill="currentColor" />
      </div>
    );
  }
  if (provider === "grok") {
    return (
      <div className="size-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-900 dark:text-white shrink-0">
        <GrokMark size={size} color="currentColor" />
      </div>
    );
  }
  if (provider === "gemini") {
    return (
      <div className="size-9 rounded-lg bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800 flex items-center justify-center shrink-0">
        <img src="/icons/gemini-sparkle.svg" alt="Gemini" className="size-4.5 object-contain" />
      </div>
    );
  }
  return (
    <div className="size-9 rounded-lg bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-300 shrink-0">
      A
    </div>
  );
}

function providerShortName(provider: string): string {
  return PROVIDER_OPTIONS.find((p) => p.id === provider)?.short ?? "AI assistant";
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return "just now";
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function formatLastActivity(iso: string | null): string {
  if (!iso) return "No activity recorded yet";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "No activity recorded yet";
  return `Last activity ${d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })}`;
}

const DEFAULT_MCP_MODULES: McpPermissionModuleMeta[] = [
  { module: "students", label: "Students", description: "Student counts, search, roll numbers, and birthdays" },
  { module: "parents", label: "Parents", description: "Parent & guardian directory and contact details" },
  { module: "staff", label: "Teachers & Staff", description: "Teaching and non-teaching staff directory" },
  { module: "academics", label: "Classes, Subjects & Timetable", description: "Classes, subjects, and weekly timetables" },
  { module: "attendance", label: "Attendance", description: "Daily student attendance summaries" },
  { module: "fees", label: "Fees", description: "Pending fees and collection summaries" },
  { module: "exams", label: "Exams", description: "Scheduled exams by class and date" },
  { module: "leaves", label: "Leaves", description: "Student and staff leave requests" },
  { module: "finance", label: "Expenses", description: "School expense totals and recent entries" },
  { module: "notices", label: "Notices", description: "Recent school announcements and notices" },
  { module: "events", label: "Calendar & Events", description: "Upcoming school calendar events" },
  { module: "transport", label: "Transport", description: "Transport routes, fees, and stops" },
  { module: "tickets", label: "Support Tickets", description: "Open and resolved support tickets" },
  { module: "system", label: "School Overview", description: "High-level school profile and counts" },
];

export function AdminAiConnect({
  initialView = "overview",
}: {
  initialView?: "overview" | "keys" | "permissions";
} = {}) {
  const [timeRange, setTimeRange] = useState<TimeRange>("30");
  const [keysModalOpen, setKeysModalOpen] = useState(initialView === "keys");
  const [permissionsPageOpen, setPermissionsPageOpen] = useState(initialView === "permissions");
  const [permReturnToKeys, setPermReturnToKeys] = useState(false);
  const [permKeyId, setPermKeyId] = useState<string>("");
  const [permDraft, setPermDraft] = useState<Record<string, boolean>>({});
  const [savingPermissions, setSavingPermissions] = useState(false);
  const [logsModalOpen, setLogsModalOpen] = useState(false);
  const [logStatusFilter, setLogStatusFilter] = useState<"all" | "success" | "blocked">("all");

  // Create key form state
  const [newProvider, setNewProvider] = useState<string>("claude");
  const [newLabel, setNewLabel] = useState<string>("");
  const [creatingKey, setCreatingKey] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<AiConnectKeyItem | null>(null);
  const [createdToken, setCreatedToken] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [testingKey, setTestingKey] = useState(false);
  const [testKeyResult, setTestKeyResult] = useState<string | null>(null);

  const router = useRouter();
  const params = useParams<{ slug?: string }>();
  const queryClient = useQueryClient();
  const currentTenantId = useAppStore((s) => s.currentTenantId);

  const { data: overview, isLoading, isError: isOverviewError } = useQuery<AiConnectOverviewResponse>({
    queryKey: ["ai-connect-overview", currentTenantId, timeRange],
    enabled: Boolean(currentTenantId),
    refetchInterval: 15_000,
    queryFn: async ({ signal }) => {
      const res = await apiFetch(`/api/ai-connect/overview?days=${timeRange}`, { signal });
      if (!res.ok) {
        throw new Error("Failed to load AI Connect overview");
      }
      return res.json();
    },
  });

  const { data: keysData } = useQuery<{
    keys: Omit<AiConnectKeyItem, "callCount">[];
    permissionModules?: McpPermissionModuleMeta[];
  }>({
    queryKey: ["ai-connect-keys", currentTenantId],
    enabled: Boolean(currentTenantId) && isOverviewError,
    queryFn: async ({ signal }) => {
      const res = await apiFetch("/api/ai-connect/keys", { signal });
      if (!res.ok) return { keys: [] };
      return res.json();
    },
  });

  const { data: allLogsData, isLoading: loadingAllLogs } = useQuery<{
    logs: AiConnectLogItem[];
    total: number;
  }>({
    queryKey: ["ai-connect-logs", currentTenantId, timeRange, logStatusFilter],
    enabled: Boolean(currentTenantId) && logsModalOpen,
    queryFn: async ({ signal }) => {
      const res = await apiFetch(
        `/api/ai-connect/logs?days=${timeRange}&status=${logStatusFilter}&limit=100`, { signal },
      );
      if (!res.ok) return { logs: [], total: 0 };
      return res.json();
    },
  });

  const activitySeries = overview?.activitySeries ?? [];
  const topicMix = overview?.topicMix ?? [];
  const connectedKeys: AiConnectKeyItem[] =
    overview?.connectedKeys !== undefined
      ? overview.connectedKeys
      : (keysData?.keys ?? []).map((k) => ({ ...k, callCount: 0 }));
  const guardrails = overview?.guardrails ?? { blockedCount: 0, recentBlocked: [] };
  const recentCalls = overview?.recentCalls ?? [];

  const activeFallbackKeys = connectedKeys.filter((k) => k.status === "active");
  const kpis = overview?.kpis ?? {
    connectedAis: activeFallbackKeys.length,
    totalKeys: connectedKeys.length,
    providerNames: Array.from(new Set(activeFallbackKeys.map((k) => k.providerLabel || k.provider))),
    questionsCount: 0,
    prevQuestionsCount: 0,
    answeredCount: 0,
    blockedCount: 0,
    cleanRatePct: null,
    avgResponseMs: 0,
    mutationsCount: 0,
  };

  const maxDayTotal = useMemo(() => {
    let maxVal = 1;
    for (const pt of activitySeries) {
      const total = pt.answered + pt.blocked;
      if (total > maxVal) maxVal = total;
    }
    return maxVal;
  }, [activitySeries]);

  const xAxisLabels = useMemo(() => {
    if (activitySeries.length === 0) {
      return [`${timeRange}d ago`, "Today"];
    }
    const lastIdx = activitySeries.length - 1;
    const mid1 = Math.floor(lastIdx / 3);
    const mid2 = Math.floor((lastIdx * 2) / 3);
    return [
      `${timeRange}d ago`,
      activitySeries[mid1]?.label ?? "",
      activitySeries[mid2]?.label ?? "",
      "Today",
    ];
  }, [activitySeries, timeRange]);

  const questionsDeltaText = useMemo(() => {
    const diff = kpis.questionsCount - kpis.prevQuestionsCount;
    if (kpis.prevQuestionsCount === 0) {
      return kpis.questionsCount === 0
        ? "No activity in window"
        : `+${kpis.questionsCount} vs previous window`;
    }
    return `${diff >= 0 ? "+" : ""}${diff} vs previous window`;
  }, [kpis.questionsCount, kpis.prevQuestionsCount]);

  async function handleCreateKey(e: React.FormEvent) {
    e.preventDefault();
    const label = newLabel.trim();
    if (!label) {
      toast.error("Please enter a label for this key");
      return;
    }
    setCreatingKey(true);
    try {
      const res = await apiFetch("/api/ai-connect/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: newProvider, label }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json?.error || "Failed to create API key");
        return;
      }
      setCreatedToken(json.rawToken ?? null);
      setTestKeyResult(null);
      setNewLabel("");
      toast.success("AI Connect key created");
      if (json.key) {
        queryClient.setQueryData<{ keys: Omit<AiConnectKeyItem, "callCount">[] }>(
          ["ai-connect-keys", currentTenantId],
          (prev) => ({
            keys: [json.key, ...(prev?.keys ?? []).filter((k) => k.id !== json.key.id)],
          }),
        );
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["ai-connect-overview"] }),
        queryClient.invalidateQueries({ queryKey: ["ai-connect-keys"] }),
      ]);
    } catch {
      toast.error("Failed to create API key");
    } finally {
      setCreatingKey(false);
    }
  }

  async function handleRevokeKey(id: string) {
    setRevokingId(id);
    try {
      const res = await apiFetch(`/api/ai-connect/keys/${id}/revoke`, {
        method: "PATCH",
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        toast.error(json?.error || "Failed to revoke key");
        return;
      }
      toast.success("Key revoked");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["ai-connect-overview"] }),
        queryClient.invalidateQueries({ queryKey: ["ai-connect-keys"] }),
      ]);
    } catch {
      toast.error("Failed to revoke key");
    } finally {
      setRevokingId(null);
    }
  }

  async function handleCopyToken(val: string) {
    if (!(await copyToClipboard(val))) {
      toast.error("Couldn’t copy — select the text and copy it manually");
      return;
    }
    setCopiedToken(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedToken(false), 2000);
  }

  async function handleCopyUrl(val: string) {
    if (!(await copyToClipboard(val))) {
      toast.error("Couldn’t copy — select the text and copy it manually");
      return;
    }
    setCopiedUrl(true);
    toast.success("MCP URL copied");
    setTimeout(() => setCopiedUrl(false), 2000);
  }

  async function handlePromptClick(prompt: string) {
    const slug = params?.slug || "demo-academy";
    if (await copyToClipboard(prompt)) {
      toast.success("Prompt copied — opening AI Assistant");
    } else {
      toast.error("Couldn’t copy the prompt");
    }
    router.push(`/${slug}/ai`);
  }

  async function handleTestKey(token: string) {
    setTestingKey(true);
    setTestKeyResult(null);
    try {
      const res = await fetch(`${API_BASE}/ai-connect/mcp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
      });
      const json = await res.json();
      if (!res.ok || json.error) {
        const msg = json?.error?.message || json?.error || "Connection test failed";
        setTestKeyResult(`Error: ${msg}`);
        toast.error(msg);
        return;
      }
      const toolCount = Array.isArray(json?.result?.tools) ? json.result.tools.length : 0;
      setTestKeyResult(`Connected · ${toolCount} read-only tools ready`);
      toast.success(`MCP key verified (${toolCount} tools)`);
      await queryClient.invalidateQueries({ queryKey: ["ai-connect-overview"] });
    } catch {
      setTestKeyResult("Error: Could not reach MCP server");
      toast.error("Could not reach MCP server");
    } finally {
      setTestingKey(false);
    }
  }

  const normalizedApiUrl = env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
  const mcpEndpointUrl = env.NEXT_PUBLIC_MCP_URL || `${normalizedApiUrl}/ai-connect/mcp`;
  const permissionModules =
    overview?.permissionModules ?? keysData?.permissionModules ?? DEFAULT_MCP_MODULES;

  function buildDraftForKey(keyItem?: AiConnectKeyItem | null): Record<string, boolean> {
    const perms = keyItem?.permissions;
    const draft: Record<string, boolean> = {};
    for (const mod of permissionModules) {
      if (!perms || typeof perms !== "object") {
        draft[mod.module] = true;
      } else {
        const arr = perms[mod.module];
        draft[mod.module] = Array.isArray(arr) && arr.length > 0;
      }
    }
    return draft;
  }

  function openPermissionsPage(targetKeyId?: string, returnToKeys = false) {
    const chosen =
      (targetKeyId ? connectedKeys.find((k) => k.id === targetKeyId) : undefined) ||
      activeFallbackKeys[0] ||
      connectedKeys[0] ||
      null;
    setPermKeyId(chosen?.id ?? "");
    setPermDraft(buildDraftForKey(chosen));
    setPermReturnToKeys(returnToKeys);
    setKeysModalOpen(false);
    setPermissionsPageOpen(true);
  }

  if (permissionsPageOpen && !permKeyId && connectedKeys.length > 0) {
    const chosen = activeFallbackKeys[0] || connectedKeys[0] || null;
    if (chosen?.id) {
      setPermKeyId(chosen.id);
      setPermDraft(buildDraftForKey(chosen));
    }
  }

  async function handleSavePermissions() {
    if (!permKeyId) return;
    setSavingPermissions(true);
    try {
      const payloadPermissions: Record<string, string[]> = {};
      for (const mod of permissionModules) {
        payloadPermissions[mod.module] = permDraft[mod.module] ? ["read"] : [];
      }
      const res = await apiFetch(`/api/ai-connect/keys/${permKeyId}/permissions`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissions: payloadPermissions }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(json?.error || "Failed to update MCP permissions");
        return;
      }
      toast.success("MCP permissions saved");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["ai-connect-overview"] }),
        queryClient.invalidateQueries({ queryKey: ["ai-connect-keys"] }),
      ]);
    } catch {
      toast.error("Failed to update MCP permissions");
    } finally {
      setSavingPermissions(false);
    }
  }

  if (permissionsPageOpen) {
    const activeKeysList = connectedKeys.filter((k) => k.status === "active");
    const selectedPermKey =
      connectedKeys.find((k) => k.id === permKeyId) || activeKeysList[0] || connectedKeys[0] || null;
    const enabledCount = permissionModules.filter((m) => permDraft[m.module]).length;

    return (
      <div className="space-y-5 max-w-4xl mx-auto pb-12 animate-in fade-in duration-200">
        {/* Top 3-column Capsule Header */}
        <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
          <div className="justify-self-start">
            <button
              type="button"
              onClick={() => {
                setPermissionsPageOpen(false);
                if (permReturnToKeys) setKeysModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <ChevronLeft className="size-3.5 stroke-[2.25] text-slate-500 dark:text-zinc-400" />
              <span>{permReturnToKeys ? "Back to Keys" : "Back to AI Connect"}</span>
            </button>
          </div>

          <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
            <ShieldCheck className="size-3.5 text-brand dark:text-blue-400" />
            <span>MCP Permissions</span>
          </div>

          <div className="justify-self-end">
            <span className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[11px] font-semibold bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 border border-brand/20">
              {enabledCount} / {permissionModules.length} enabled
            </span>
          </div>
        </div>

        {/* Key Selector & Quick Actions */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
                <ShieldCheck className="size-4" />
              </span>
              <div>
                <h2 className="text-base font-bold tracking-tight text-foreground font-[family-name:var(--font-lexend)]">
                  Control MCP Access
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Choose which school modules this MCP key is allowed to read. Disabled modules are blocked immediately.
                </p>
              </div>
            </div>

            {selectedPermKey && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const next: Record<string, boolean> = {};
                    permissionModules.forEach((m) => (next[m.module] = true));
                    setPermDraft(next);
                  }}
                  className="h-8 px-3 rounded-full border border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[11px] font-semibold text-foreground cursor-pointer"
                >
                  Allow all
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next: Record<string, boolean> = {};
                    permissionModules.forEach((m) => (next[m.module] = false));
                    setPermDraft(next);
                  }}
                  className="h-8 px-3 rounded-full border border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Disable all
                </button>
              </div>
            )}
          </div>

          {activeKeysList.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-zinc-800">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mr-1">
                Key:
              </span>
              {activeKeysList.map((k) => {
                const active = k.id === selectedPermKey?.id;
                return (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => {
                      setPermKeyId(k.id);
                      setPermDraft(buildDraftForKey(k));
                    }}
                    className={`inline-flex items-center gap-2 h-8 px-3 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "border-brand/60 bg-brand/10 text-brand dark:border-brand/40 dark:bg-brand/20 dark:text-blue-300"
                        : "border-slate-200/80 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <ProviderBadge provider={k.provider} size={14} inline />
                    <span>{k.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Modules Grid or Empty State */}
        {!selectedPermKey ? (
          <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs py-14 sm:py-16 px-6 text-center flex flex-col items-center justify-center">
            <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
              <KeyRound className="size-6" />
            </div>
            <p className="text-base font-semibold tracking-tight text-foreground">No active MCP keys</p>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 max-w-sm leading-relaxed">
              Create an MCP key first, then configure which modules it can access.
            </p>
            <Button
              type="button"
              onClick={() => {
                setPermissionsPageOpen(false);
                setKeysModalOpen(true);
              }}
              className="mt-5 h-9 rounded-full px-4 text-xs font-semibold bg-brand hover:bg-brand/90 text-white cursor-pointer shadow-2xs"
            >
              <Plus className="size-3.5 stroke-[2.5]" />
              Create MCP key
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {permissionModules.map((mod) => {
                const enabled = Boolean(permDraft[mod.module]);
                return (
                  <div
                    key={mod.module}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition-colors ${
                      enabled
                        ? "border-brand/30 bg-white dark:bg-zinc-900"
                        : "border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/50 opacity-80"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground">{mod.label}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                        {mod.description}
                      </p>
                    </div>
                    <Switch
                      checked={enabled}
                      onCheckedChange={(checked) =>
                        setPermDraft((prev) => ({ ...prev, [mod.module]: checked }))
                      }
                      className="data-[state=checked]:bg-brand shrink-0"
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setPermissionsPageOpen(false);
                  if (permReturnToKeys) setKeysModalOpen(true);
                }}
                className="h-10 rounded-full px-5 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={savingPermissions}
                onClick={handleSavePermissions}
                className="h-10 rounded-full px-6 text-xs font-semibold bg-brand hover:bg-brand/90 text-white gap-1.5 shadow-2xs cursor-pointer"
              >
                {savingPermissions ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Save className="size-3.5" />
                )}
                {savingPermissions ? "Saving..." : "Save Permissions"}
              </Button>
            </div>
          </>
        )}
      </div>
    );
  }

  if (keysModalOpen) {
    return (
      <div className="space-y-5 max-w-4xl mx-auto pb-12 animate-in fade-in duration-200">
        {/* Top 3-column Capsule Header */}
        <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
          <div className="justify-self-start">
            <button
              type="button"
              onClick={() => setKeysModalOpen(false)}
              className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <ChevronLeft className="size-3.5 stroke-[2.25] text-slate-500 dark:text-zinc-400" />
              <span>Back to AI Connect</span>
            </button>
          </div>

          <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
            <KeyRound className="size-3.5 text-brand dark:text-blue-400" />
            <span>Manage AI Connect Keys</span>
          </div>

          <div className="justify-self-end shrink-0">
            <span className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[11px] font-semibold bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 border border-brand/20 whitespace-nowrap">
              {activeFallbackKeys.length} active
            </span>
          </div>
        </div>

        {/* Endpoint & Description Card */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-2xs space-y-3 sm:space-y-3.5">
          <div className="flex items-center sm:items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
              <KeyRound className="size-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-bold tracking-tight text-foreground font-[family-name:var(--font-lexend)]">
                Manage AI Connect Keys
              </h2>
              <p className="hidden sm:block text-xs text-muted-foreground mt-0.5">
                Create read-only MCP keys for your team&apos;s AI assistants. Every request is scoped and logged.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl sm:rounded-full border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-3 sm:pl-4 sm:pr-1.5 sm:py-1.5 min-w-0">
            <div className="flex items-center justify-between sm:hidden">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                MCP URL
              </span>
              <button
                type="button"
                onClick={() => handleCopyUrl(mcpEndpointUrl)}
                className={`inline-flex items-center gap-1.5 h-7 rounded-full px-3 text-[11px] font-semibold transition-colors shrink-0 cursor-pointer ${
                  copiedUrl
                    ? "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15"
                    : "text-brand dark:text-blue-300 bg-brand/10 dark:bg-brand/20 hover:bg-brand/15 dark:hover:bg-brand/30"
                }`}
              >
                {copiedUrl ? <Check className="size-3" /> : <Copy className="size-3" />}
                {copiedUrl ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="min-w-0 flex-1 flex items-center gap-2">
              <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 shrink-0">
                MCP URL
              </span>
              <code className="text-[11px] sm:text-xs font-mono text-slate-700 dark:text-zinc-300 break-all sm:break-normal sm:truncate min-w-0 leading-relaxed sm:leading-normal">
                {mcpEndpointUrl}
              </code>
            </div>
            <button
              type="button"
              onClick={() => handleCopyUrl(mcpEndpointUrl)}
              className={`hidden sm:inline-flex items-center gap-1.5 h-7 rounded-full px-3 text-[11px] font-semibold transition-colors shrink-0 cursor-pointer ${
                copiedUrl
                  ? "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15"
                  : "text-brand dark:text-blue-300 bg-brand/10 dark:bg-brand/20 hover:bg-brand/15 dark:hover:bg-brand/30"
              }`}
            >
              {copiedUrl ? <Check className="size-3" /> : <Copy className="size-3" />}
              {copiedUrl ? "Copied" : "Copy"}
            </button>
          </div>
        </div>

        {/* Create New Key Card */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-2xs space-y-4">
          <form onSubmit={handleCreateKey} className="space-y-4 min-w-0">
            <div className="space-y-2">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Assistant
              </label>
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
                {PROVIDER_OPTIONS.map((opt) => {
                  const active = newProvider === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setNewProvider(opt.id)}
                      className={`flex flex-col items-center justify-center gap-1 sm:gap-1.5 rounded-xl sm:rounded-2xl border py-2 px-1 sm:py-3 sm:px-2 text-[10px] sm:text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "border-brand bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-200 shadow-2xs ring-1 ring-brand/30"
                          : "border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700"
                      }`}
                    >
                      <ProviderBadge provider={opt.id} size={18} />
                      <span className="truncate max-w-full">
                        {opt.id === "custom" ? "Custom" : opt.short}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 min-w-0">
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Key label (e.g. Office Mac, Principal Claude)"
                className="w-full sm:flex-1 min-w-0 h-10 shrink-0 rounded-full border border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 text-xs text-foreground placeholder:text-slate-400 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand transition-all"
              />
              <button
                type="submit"
                disabled={creatingKey}
                className="h-10 px-5 rounded-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-brand hover:bg-brand/90 disabled:opacity-60 shadow-2xs transition-colors shrink-0 cursor-pointer"
                style={{ background: "var(--brand, #0A61EE)", color: "var(--action-on-primary, #FFFFFF)" }}
              >
                {creatingKey ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Plus className="size-3.5" />
                )}
                Create key
              </button>
            </div>
          </form>

          {/* One-time Token Reveal */}
          {createdToken && (
            <div className="rounded-2xl border border-brand/25 bg-brand/10 dark:border-brand/30 dark:bg-brand/15 p-3.5 sm:p-4 space-y-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <p className="text-xs font-semibold text-brand dark:text-blue-200 min-w-0">
                  Copy this key now — it won&apos;t be shown again
                </p>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brand/15 text-brand dark:bg-brand/25 dark:text-blue-300 shrink-0">
                  Read-only
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
                <code className="flex-1 min-w-0 text-[11px] sm:text-xs font-mono bg-white dark:bg-zinc-950 px-3 py-2 sm:px-3.5 rounded-xl sm:rounded-full border border-brand/20 dark:border-brand/30 break-all sm:break-normal sm:truncate text-slate-800 dark:text-zinc-200 leading-relaxed sm:leading-normal">
                  {createdToken}
                </code>
                <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyToken(createdToken)}
                    className="w-full sm:w-auto justify-center h-8 rounded-full border-brand/25 dark:border-brand/30 bg-white dark:bg-zinc-900 text-brand dark:text-blue-300 text-[11px] font-semibold shrink-0 cursor-pointer"
                  >
                    {copiedToken ? (
                      <>
                        <Check className="size-3.5 sm:mr-0 mr-1.5 text-brand" />
                        <span className="sm:hidden">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5 sm:mr-0 mr-1.5" />
                        <span className="sm:hidden">Copy key</span>
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={testingKey}
                    onClick={() => handleTestKey(createdToken)}
                    className="w-full sm:w-auto justify-center h-8 rounded-full border-brand/25 dark:border-brand/30 bg-white dark:bg-zinc-900 text-brand dark:text-blue-300 text-[11px] font-semibold shrink-0 cursor-pointer"
                  >
                    {testingKey ? <Loader2 className="size-3.5 animate-spin" /> : "Test key"}
                  </Button>
                </div>
              </div>
              {testKeyResult && (
                <p
                  className={`text-[11px] font-medium ${
                    testKeyResult.startsWith("Error:")
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-brand dark:text-blue-300"
                  }`}
                >
                  {testKeyResult}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Issued Keys Card */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Issued keys ({connectedKeys.length})
            </span>
          </div>

          {connectedKeys.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 py-10 px-4 text-center space-y-2 bg-slate-50/40 dark:bg-zinc-900/40">
              <div className="mx-auto size-10 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-400">
                <KeyRound className="size-4" />
              </div>
              <p className="text-xs font-semibold text-foreground">
                No keys created yet
              </p>
              <p className="text-[11px] text-muted-foreground">
                Choose an assistant above and give your key a label to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {connectedKeys.map((k) => (
                <div
                  key={k.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ProviderBadge provider={k.provider} size={18} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-foreground truncate">
                          {k.label}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                            k.status === "active"
                              ? "bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300"
                              : "bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400"
                          }`}
                        >
                          {k.status === "active" ? "Active" : "Revoked"}
                        </span>
                      </div>
                      <div className="text-[11px] text-muted-foreground font-mono mt-0.5 truncate">
                        {k.keyPrefix}•••• · {k.callCount} call{k.callCount === 1 ? "" : "s"}
                      </div>
                    </div>
                  </div>
                  {k.status === "active" && (
                    <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-1.5 shrink-0 pt-2.5 border-t border-slate-200/70 dark:border-zinc-800/80 sm:border-t-0 sm:pt-0">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openPermissionsPage(k.id, true)}
                        className="w-full sm:w-auto justify-center h-8 px-3 rounded-full text-[11px] font-semibold border-slate-200/90 dark:border-zinc-700 text-foreground hover:border-brand/40 cursor-pointer"
                      >
                        <ShieldCheck className="size-3.5 mr-1 text-brand dark:text-blue-400" />
                        Permissions
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={revokingId === k.id}
                        onClick={() => setRevokeTarget(k)}
                        className="w-full sm:w-auto justify-center text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 border-rose-200/70 dark:border-rose-900/60 h-8 px-3 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer"
                      >
                        {revokingId === k.id ? "Revoking..." : "Revoke"}
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Revoke Key Confirmation */}
        <AlertDialog open={Boolean(revokeTarget)} onOpenChange={(open) => !open && setRevokeTarget(null)}>
          <AlertDialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-2xl p-5 gap-4">
            <AlertDialogHeader className="text-left space-y-1.5">
              <AlertDialogTitle className="text-base font-bold">
                Revoke MCP key?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-xs leading-relaxed">
                This will immediately revoke{" "}
                <span className="font-semibold text-foreground">{revokeTarget?.label}</span>{" "}
                (<span className="font-mono">{revokeTarget?.keyPrefix}••••</span>). Any AI assistant using this key will lose access. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="grid grid-cols-2 sm:flex sm:flex-row sm:justify-end gap-2">
              <AlertDialogCancel
                className="w-full sm:w-auto h-9 rounded-full px-4 text-xs font-semibold cursor-pointer m-0"
                disabled={Boolean(revokingId)}
              >
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={async (e) => {
                  e.preventDefault();
                  if (!revokeTarget) return;
                  const targetId = revokeTarget.id;
                  await handleRevokeKey(targetId);
                  setRevokeTarget(null);
                }}
                disabled={Boolean(revokingId)}
                className="w-full sm:w-auto h-9 rounded-full px-4 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
              >
                {revokingId ? "Revoking..." : "Revoke key"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto pb-12 animate-in fade-in duration-200">
      {/* Sticky Top Header (stays pinned for the full page scroll on mobile & desktop) */}
      <div className="sticky -top-2.5 sm:-top-4 lg:-top-6 z-20 -mx-2.5 px-2.5 sm:-mx-4 sm:px-4 lg:-mx-6 lg:px-6 -mt-2.5 lg:-mt-4 py-1.5 bg-background/95 backdrop-blur-md flex items-center justify-between gap-2 sm:gap-4">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs shrink-0">
          <span className="grid size-5 place-items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300">
            <Radio className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            AI Connect
          </h1>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
            MCP
          </span>
        </div>

        {/* Mobile Quick Actions */}
        <div className="flex sm:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setCreatedToken(null);
              setTestKeyResult(null);
              setKeysModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 h-9 rounded-full bg-brand hover:bg-brand/90 px-3 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
          >
            <KeyRound className="size-3.5" />
            <span>Keys</span>
          </button>
          <button
            type="button"
            onClick={() => openPermissionsPage(undefined, false)}
            title="Permissions & Settings"
            aria-label="Permissions & Settings"
            className="inline-flex items-center justify-center size-9 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-brand/10 hover:text-brand transition-colors cursor-pointer"
          >
            <ShieldCheck className="size-4 text-brand dark:text-blue-400" />
          </button>
        </div>

        {/* Desktop Actions + Time Filter */}
        <div className="hidden sm:flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setCreatedToken(null);
              setTestKeyResult(null);
              setKeysModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 h-9 rounded-full bg-brand hover:bg-brand/90 px-3.5 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
          >
            <KeyRound className="size-3.5" />
            <span>Manage keys</span>
          </button>

          <button
            type="button"
            onClick={() => openPermissionsPage(undefined, false)}
            className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-brand/10 hover:text-brand hover:border-brand/30 transition-colors cursor-pointer"
          >
            <ShieldCheck className="size-3.5 text-brand dark:text-blue-400" />
            <span>Permissions</span>
          </button>

          <div
            role="group"
            aria-label="Time range"
            className="inline-flex gap-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-1 shadow-2xs"
          >
            {(["7", "30", "90"] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`rounded-full transition-colors text-xs font-semibold px-3 py-1 cursor-pointer ${
                  timeRange === range
                    ? "bg-brand text-white shadow-2xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
                style={
                  timeRange === range
                    ? { background: "var(--brand, #0A61EE)", color: "var(--action-on-primary, #FFFFFF)" }
                    : undefined
                }
              >
                {range} days
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Time Filter Row */}
      <div
        role="group"
        aria-label="Time range"
        className="flex sm:hidden w-full justify-between gap-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-1 shadow-2xs"
      >
        {(["7", "30", "90"] as const).map((range) => (
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`flex-1 rounded-full transition-colors text-xs font-semibold px-3 py-1 cursor-pointer ${
              timeRange === range
                ? "bg-brand text-white shadow-2xs"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
            style={
              timeRange === range
                ? { background: "var(--brand, #0A61EE)", color: "var(--action-on-primary, #FFFFFF)" }
                : undefined
            }
          >
            {range} days
          </button>
        ))}
      </div>

      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 sm:p-6 mb-4 shadow-2xs">
        <div className="relative grid gap-4 sm:gap-6 lg:gap-8 items-center grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.18fr)]">
          {/* Left Hero Content */}
          <div className="space-y-2.5 sm:space-y-4 max-w-xl">
            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-wider text-brand dark:text-blue-400 uppercase">
              <span className="size-2 rounded-full bg-brand animate-pulse" />
              AI CONNECT · LIVE
            </div>

            <div>
              <h2 className="font-[family-name:var(--font-lexend)] font-semibold tracking-tight text-xl sm:text-[32px] sm:leading-[36px] text-[#0F172A] dark:text-white">
                Your office can just{" "}
                <span className="text-brand dark:text-blue-400">ask.</span>
              </h2>
              <p className="hidden sm:block text-sm text-slate-500 dark:text-slate-400 leading-relaxed mt-3">
                Connect Claude or ChatGPT and get instant answers from your own school data —{" "}
                <strong className="font-semibold text-slate-800 dark:text-slate-100">
                  read-only
                </strong>
                , scoped to each person, and every question logged.
              </p>
            </div>

            {/* Feature Tags (Desktop) */}
            <div className="hidden sm:flex flex-wrap items-center gap-2 pt-0.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand/10 dark:bg-brand/15 text-slate-700 dark:text-slate-300 border border-brand/20 dark:border-brand/30 text-xs font-medium">
                <ShieldCheck className="size-3.5 text-brand" />
                Scoped access
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand/10 dark:bg-brand/15 text-slate-700 dark:text-slate-300 border border-brand/20 dark:border-brand/30 text-xs font-medium">
                <span className="font-bold text-xs text-brand">₹</span>
                Amounts can be masked
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand/10 dark:bg-brand/15 text-slate-700 dark:text-slate-300 border border-brand/20 dark:border-brand/30 text-xs font-medium">
                <RotateCcw className="size-3.5 text-brand" />
                Revoke anytime
              </div>
            </div>

            {/* Status Line */}
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">
              {kpis.connectedAis} connected · {kpis.answeredCount} answered ·{" "}
              <span className="text-brand dark:text-blue-400 font-bold">
                {kpis.mutationsCount} changed
              </span>
            </p>

            {/* Brand Logos Row */}
            <div className="flex items-center gap-2 sm:gap-2.5 pt-0.5">
              <div className="size-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 shadow-xs flex items-center justify-center text-slate-900 dark:text-white">
                <ChatGPTMark size={18} fill="currentColor" />
              </div>
              <div className="size-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 shadow-xs flex items-center justify-center">
                <ClaudeMark size={20} />
              </div>
              <div className="size-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 shadow-xs flex items-center justify-center">
                <img src="/icons/gemini-sparkle.svg" alt="Gemini" className="size-5 object-contain" />
              </div>
              <div className="size-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 shadow-xs flex items-center justify-center text-slate-900 dark:text-white">
                <GrokMark size={18} color="currentColor" />
              </div>
              <div className="size-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 shadow-xs flex items-center justify-center text-slate-900 dark:text-white">
                <svg className="size-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="5" y="5" width="6" height="6" rx="1.5" />
                  <rect x="13" y="5" width="6" height="6" rx="1.5" />
                  <rect x="5" y="13" width="6" height="6" rx="1.5" />
                  <rect x="13" y="13" width="6" height="6" rx="1.5" />
                  <path d="M8 8l8 8M16 8l-8 8" />
                </svg>
              </div>
            </div>
          </div>

          {/* Right Hero Showcase Component */}
          <div className="hidden sm:flex w-full justify-end">
            <AIChatShowcase height={346} />
          </div>
        </div>
      </div>

      {/* 4 KPI Metrics Row (horizontal scroll on mobile, 2/4-col grid on sm/lg) */}
      <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 no-scrollbar sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-4 sm:overflow-visible mb-4">
        {/* Metric 1: Connected AIs */}
        <div className="min-w-[215px] snap-start shrink-0 sm:min-w-0 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-[18px] shadow-2xs space-y-2.5 sm:space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
            <span className="flex size-6 items-center justify-center rounded-md bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-400 shrink-0">
              <Radio className="size-3.5" />
            </span>
            Connected AIs
          </div>
          <div>
            <div className="text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)] tabular-nums">
              {isLoading ? "—" : kpis.connectedAis}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1 truncate">
              {kpis.providerNames.length > 0 ? kpis.providerNames.join(", ") : "No active keys"}
            </div>
          </div>
        </div>

        {/* Metric 2: Questions - [timeRange] days */}
        <div className="min-w-[215px] snap-start shrink-0 sm:min-w-0 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-[18px] shadow-2xs space-y-2.5 sm:space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
            <span className="flex size-6 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 shrink-0">
              <MessageSquare className="size-3.5" />
            </span>
            Questions · {timeRange} days
          </div>
          <div>
            <div className="text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)] tabular-nums">
              {isLoading ? "—" : kpis.questionsCount}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1 truncate">{questionsDeltaText}</div>
          </div>
        </div>

        {/* Metric 3: Answered cleanly */}
        <div className="min-w-[215px] snap-start shrink-0 sm:min-w-0 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-[18px] shadow-2xs space-y-2.5 sm:space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
            <span className="flex size-6 items-center justify-center rounded-md bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400 shrink-0">
              <ShieldCheck className="size-3.5" />
            </span>
            Answered cleanly
          </div>
          <div>
            <div className="text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)] tabular-nums">
              {isLoading ? "—" : kpis.cleanRatePct !== null ? `${kpis.cleanRatePct}%` : "—"}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1 truncate">
              {kpis.answeredCount} of {kpis.questionsCount} · {kpis.blockedCount} blocked
            </div>
          </div>
        </div>

        {/* Metric 4: Avg response */}
        <div className="min-w-[215px] snap-start shrink-0 sm:min-w-0 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-[18px] shadow-2xs space-y-2.5 sm:space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
            <span className="flex size-6 items-center justify-center rounded-md bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400 shrink-0">
              <Zap className="size-3.5" />
            </span>
            Avg response
          </div>
          <div>
            <div className="text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)] tabular-nums">
              {isLoading ? "—" : `${(kpis.avgResponseMs / 1000).toFixed(2)}s`}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1 truncate">
              {kpis.questionsCount === 0
                ? "No calls yet"
                : kpis.avgResponseMs < 1000
                  ? "Fast & reliable"
                  : "Normal latency"}
            </div>
          </div>
        </div>
      </div>

      {/* Middle Section: Activity (Left) + Connected AIs & Guardrails (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Left Column (2 cols): Activity Chart + What your AI asks about */}
        <div className="lg:col-span-2 space-y-4">
          {/* Activity Over Time Card (Desktop/Tablet) */}
          <div className="hidden sm:block rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-400">
                  <Activity className="size-4.5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)]">
                    Activity over time
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Questions per day · last {timeRange} days
                  </p>
                </div>
              </div>

              {/* Chart Legend */}
              <div className="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400 pl-12 sm:pl-0 shrink-0">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-brand" />
                  Answered
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-amber-500" />
                  Blocked
                </span>
              </div>
            </div>

            {/* Dynamic Bar Chart */}
            <div className="mt-8 pt-4">
              <div className="h-44 w-full flex items-end justify-between gap-1.5 sm:gap-2 px-1 sm:px-4 border-b border-slate-200/80 dark:border-slate-800">
                {activitySeries.length === 0 ? (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                    {isLoading
                      ? "Loading activity..."
                      : isOverviewError
                        ? "Unable to load activity — please refresh"
                        : "No activity in this window"}
                  </div>
                ) : (
                  activitySeries.map((pt) => {
                    const total = pt.answered + pt.blocked;
                    if (total === 0) {
                      return (
                        <div
                          key={pt.date}
                          className="flex-1 flex flex-col items-center justify-end h-full"
                          title={`${pt.label}: 0 calls`}
                        >
                          <div className="w-full max-w-[44px] h-0.5 rounded-t-sm bg-brand/100/20 dark:bg-slate-800" />
                        </div>
                      );
                    }
                    const totalPct = Math.max(8, Math.round((total / maxDayTotal) * 90));
                    const answeredShare = Math.round((pt.answered / total) * 100);
                    const blockedShare = 100 - answeredShare;
                    return (
                      <div
                        key={pt.date}
                        className="flex-1 flex flex-col items-center justify-end h-full group"
                        title={`${pt.label}: ${pt.answered} answered, ${pt.blocked} blocked`}
                      >
                        <div
                          className="w-full max-w-[48px] flex flex-col justify-end rounded-t-md overflow-hidden shadow-xs transition-all duration-300 group-hover:brightness-110"
                          style={{ height: `${totalPct}%` }}
                        >
                          {pt.blocked > 0 && (
                            <div
                              className="w-full bg-amber-500"
                              style={{ height: `${blockedShare}%` }}
                            />
                          )}
                          {pt.answered > 0 && (
                            <div
                              className="w-full bg-gradient-to-t from-blue-700 via-brand to-blue-400"
                              style={{ height: `${answeredShare}%` }}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* X Axis Labels */}
              <div className="flex justify-between items-center text-[11px] font-medium text-slate-400 dark:text-slate-500 pt-3 px-1 sm:px-4">
                {xAxisLabels.map((lbl, idx) => (
                  <span key={`${lbl}-${idx}`}>{lbl}</span>
                ))}
              </div>
            </div>
          </div>

          {/* What your AI asks about */}
          <div className={`${topicMix.length === 0 ? "hidden sm:block" : ""} rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs`}>
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
                <Search className="size-4.5" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)]">
                  What your AI asks about
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Most-used tools & module mix
                </p>
              </div>
            </div>

            {topicMix.length === 0 ? (
              <div className="mt-4 py-4 text-left">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No questions asked yet in this window.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {topicMix.map((topic) => (
                  <div key={`${topic.method}-${topic.module}`} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">
                          {topic.module}
                        </span>
                        <span className="font-mono text-slate-800 dark:text-slate-200 truncate">
                          {topic.method}
                        </span>
                      </div>
                      <span className="text-slate-500 dark:text-slate-400 font-medium shrink-0">
                        {topic.count} call{topic.count === 1 ? "" : "s"} ({topic.percentage}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-brand/100 transition-all duration-300"
                        style={{ width: `${Math.max(4, topic.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 col): Connected AIs + Guardrails held */}
        <div className="space-y-4">
          {/* Connected AIs Card */}
          <div className="rounded-[16px] overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                  <KeyRound className="size-4.5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)]">
                    Connected AIs
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Most active this window
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setCreatedToken(null);
                  setTestKeyResult(null);
                  setKeysModalOpen(true);
                }}
                className="hidden sm:inline-flex text-xs font-semibold text-brand dark:text-blue-400 hover:text-brand hover:underline shrink-0 cursor-pointer"
              >
                Manage keys
              </button>
            </div>

            {/* AI Connected List */}
            <div className="mt-4 sm:mt-5 space-y-2.5 sm:space-y-3">
              {connectedKeys.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center space-y-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No AI assistants connected yet.
                  </p>
                  <button
                    onClick={() => {
                      setCreatedToken(null);
                      setTestKeyResult(null);
                      setKeysModalOpen(true);
                    }}
                    className="text-xs font-semibold text-brand dark:text-blue-400 hover:underline"
                  >
                    + Create your first MCP key
                  </button>
                </div>
              ) : (
                connectedKeys.slice(0, 4).map((k) => (
                  <div
                    key={k.id}
                    className="p-3 sm:p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                      <ProviderBadge provider={k.provider} size={18} />
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-white leading-snug break-words">
                          {k.providerLabel}
                        </h4>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                          {k.label} · {k.userName}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {k.callCount}
                      </span>
                      <div
                        className={`text-[10px] font-medium ${
                          k.status === "active"
                            ? "text-brand dark:text-blue-400"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        {k.status === "active" ? "Active" : "Revoked"}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Guardrails Held Card */}
          <div className={`${guardrails.blockedCount === 0 ? "hidden sm:block" : ""} rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-2xs`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-400">
                  <ShieldCheck className="size-4.5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)]">
                    Guardrails held
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Blocked before any data left
                  </p>
                </div>
              </div>

              <div className="text-2xl font-extrabold text-amber-500 font-[family-name:var(--font-lexend)]">
                {guardrails.blockedCount}
              </div>
            </div>

            {guardrails.blockedCount === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-4 leading-relaxed">
                No blocked requests — everything asked was within allowed access.
              </p>
            ) : (
              <div className="mt-4 space-y-2">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {guardrails.blockedCount} request{guardrails.blockedCount === 1 ? "" : "s"} blocked
                  before any data left:
                </p>
                {guardrails.recentBlocked.slice(0, 2).map((b) => (
                  <div
                    key={b.id}
                    className="flex items-start gap-2 text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/50 rounded-lg px-2.5 py-1.5"
                  >
                    <ShieldAlert className="size-3.5 shrink-0 mt-0.5" />
                    <span className="truncate">
                      <span className="font-mono font-semibold">{b.method}</span> · {b.blockReason}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Call Feed Section */}
      <div className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 mb-4 shadow-2xs">
        <div className="flex items-center justify-between gap-2 pb-3.5 sm:pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900 shrink-0 whitespace-nowrap">
              <span className="size-1.5 rounded-full bg-rose-500 animate-pulse" />
              LIVE
            </span>
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)] leading-snug">
              See exactly what each AI reads
            </h3>
          </div>

          <button
            onClick={() => setLogsModalOpen(true)}
            className="text-xs font-semibold text-brand dark:text-blue-400 hover:text-brand flex items-center gap-1 hover:underline shrink-0 whitespace-nowrap cursor-pointer"
          >
            View all
            <ChevronRight className="size-3.5" />
          </button>
        </div>

        {/* Live Call Rows */}
        {recentCalls.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            {isLoading
              ? "Loading recent calls..."
              : "No AI calls recorded yet in this window. Connect an assistant via Manage keys to start."}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {recentCalls.map((call) => {
              const isBlocked = call.status === "blocked";
              return (
                <div
                  key={call.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 px-2 rounded-lg transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                    <ProviderBadge provider={call.provider} size={16} />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug sm:truncate">
                        {providerShortName(call.provider)} · {call.keyLabel} · {call.userName}
                        <span className="hidden sm:inline text-slate-600 dark:text-slate-400 font-mono text-[11px] font-normal">
                          {" "}
                          — {call.method}
                        </span>
                      </div>
                      <div className="sm:hidden text-slate-500 dark:text-slate-400 font-mono text-[11px] mt-0.5 truncate">
                        {call.method}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:gap-6 text-xs shrink-0 self-end sm:self-auto">
                    {typeof call.rowCount === "number" && (
                      <span className="text-slate-400 font-mono text-[11px]">
                        {call.rowCount} row{call.rowCount === 1 ? "" : "s"}
                      </span>
                    )}
                    <span className="text-slate-400 font-mono text-[11px]">
                      {(call.durationMs / 1000).toFixed(1)}s
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        isBlocked
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200/70 dark:border-amber-800"
                          : "bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300 border-brand/20 dark:border-brand/30"
                      }`}
                    >
                      {isBlocked ? "Blocked" : "Success"}
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      {formatRelativeTime(call.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer "TRY ASKING YOUR AI" Section */}
      <div className="space-y-3 pt-1">
        <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase font-[family-name:var(--font-lexend)]">
          Try asking your AI
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handlePromptClick(prompt)}
              className="text-left rounded-[16px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center gap-3.5 hover:border-brand/60 hover:shadow-xs transition-all cursor-pointer group"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-400 group-hover:scale-105 transition-transform">
                <Sparkles className="size-4.5" />
              </span>
              <p className="text-xs sm:text-[13px] font-medium text-slate-800 dark:text-slate-200 group-hover:text-brand dark:group-hover:text-blue-400 transition-colors">
                {prompt}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Metadata Disclaimer */}
      <p className="text-[11px] text-slate-400 dark:text-slate-500 pt-2">
        {formatLastActivity(overview?.lastActivityAt ?? null)} · Every call is read-only and permanently logged in Call History.
      </p>

      {/* Call History Dialog */}
      <Dialog open={logsModalOpen} onOpenChange={setLogsModalOpen}>
        <DialogContent className="w-[calc(100%-1.5rem)] max-w-2xl rounded-2xl p-4 sm:p-6">
          <DialogHeader className="text-left">
            <DialogTitle className="text-base sm:text-lg">AI Connect Call History</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Read-only audit log of every MCP request in the last {timeRange} days.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-2">
            {(["all", "success", "blocked"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setLogStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize border transition-colors cursor-pointer ${
                  logStatusFilter === st
                    ? "bg-brand text-white border-brand"
                    : "bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-slate-300 dark:hover:border-zinc-600"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="max-h-[60vh] sm:max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800 -mx-1 px-1">
            {loadingAllLogs ? (
              <div className="py-8 text-center text-xs text-slate-400">Loading call history...</div>
            ) : (allLogsData?.logs ?? []).length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No calls matching this filter.
              </div>
            ) : (
              (allLogsData?.logs ?? []).map((log) => (
                <div
                  key={log.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 text-xs"
                >
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                    <ProviderBadge provider={log.provider} size={15} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 sm:block">
                        <div className="font-semibold text-slate-800 dark:text-zinc-200 truncate">
                          {providerShortName(log.provider)} · {log.keyLabel}
                          <span className="hidden sm:inline font-mono font-normal text-slate-500 dark:text-zinc-400">
                            {" "}
                            — {log.method}
                          </span>
                        </div>
                        <span
                          className={`sm:hidden px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                            log.status === "blocked"
                              ? "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                              : "bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300"
                          }`}
                        >
                          {log.status === "blocked" ? "Blocked" : "Success"}
                        </span>
                      </div>
                      <div className="sm:hidden flex items-center justify-between gap-2 mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                        <span className="font-mono truncate">{log.method}</span>
                        <span className="shrink-0 font-mono text-slate-400 dark:text-zinc-500">
                          {(log.durationMs / 1000).toFixed(2)}s · {formatRelativeTime(log.createdAt)}
                        </span>
                      </div>
                      {log.blockReason && (
                        <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5 truncate">
                          {log.blockReason}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="hidden sm:flex items-center gap-3 shrink-0">
                    <span className="text-slate-400 font-mono text-[11px]">
                      {(log.durationMs / 1000).toFixed(2)}s
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        log.status === "blocked"
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                          : "bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300"
                      }`}
                    >
                      {log.status === "blocked" ? "Blocked" : "Success"}
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      {formatRelativeTime(log.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
