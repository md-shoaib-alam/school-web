"use client";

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
  ChevronRight,
  Copy,
  Check,
  Plus,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import AIChatShowcase, { ClaudeMark, GrokMark, ChatGPTMark } from "./AIChatShowcase";
import { apiFetch } from "@/lib/api";
import { env } from "@/lib/env";
import { useAppStore } from "@/store/use-app-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type TimeRange = "7" | "30" | "90";

interface AiConnectKeyItem {
  id: string;
  provider: string;
  providerLabel: string;
  label: string;
  userName: string;
  keyPrefix: string;
  status: "active" | "revoked" | string;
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

function ProviderBadge({ provider, size = 18 }: { provider: string; size?: number }) {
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
      <div className="size-9 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800 flex items-center justify-center shrink-0">
        <svg className="size-4.5" viewBox="0 0 24 24">
          <path
            d="M12 2a10 10 0 0 0 2.5 7.5A10 10 0 0 0 22 12a10 10 0 0 0-7.5 2.5A10 10 0 0 0 12 22a10 10 0 0 0-2.5-7.5A10 10 0 0 0 2 12a10 10 0 0 0 7.5-2.5A10 10 0 0 0 12 2z"
            fill="#4285F4"
          />
        </svg>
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

export function AdminAiConnect() {
  const [timeRange, setTimeRange] = useState<TimeRange>("30");
  const [keysModalOpen, setKeysModalOpen] = useState(false);
  const [logsModalOpen, setLogsModalOpen] = useState(false);
  const [logStatusFilter, setLogStatusFilter] = useState<"all" | "success" | "blocked">("all");

  // Create key form state
  const [newProvider, setNewProvider] = useState<string>("claude");
  const [newLabel, setNewLabel] = useState<string>("");
  const [creatingKey, setCreatingKey] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [createdToken, setCreatedToken] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);
  const [testingKey, setTestingKey] = useState(false);
  const [testKeyResult, setTestKeyResult] = useState<string | null>(null);

  const router = useRouter();
  const params = useParams<{ slug?: string }>();
  const queryClient = useQueryClient();
  const currentTenantId = useAppStore((s) => s.currentTenantId);

  const { data: overview, isLoading } = useQuery<AiConnectOverviewResponse>({
    queryKey: ["ai-connect-overview", currentTenantId, timeRange],
    enabled: Boolean(currentTenantId),
    refetchInterval: 15_000,
    queryFn: async () => {
      const res = await apiFetch(`/api/ai-connect/overview?days=${timeRange}`);
      if (!res.ok) {
        throw new Error("Failed to load AI Connect overview");
      }
      return res.json();
    },
  });

  const { data: allLogsData, isLoading: loadingAllLogs } = useQuery<{
    logs: AiConnectLogItem[];
    total: number;
  }>({
    queryKey: ["ai-connect-logs", currentTenantId, timeRange, logStatusFilter],
    enabled: Boolean(currentTenantId) && logsModalOpen,
    queryFn: async () => {
      const res = await apiFetch(
        `/api/ai-connect/logs?days=${timeRange}&status=${logStatusFilter}&limit=100`,
      );
      if (!res.ok) return { logs: [], total: 0 };
      return res.json();
    },
  });

  const kpis = overview?.kpis ?? {
    connectedAis: 0,
    totalKeys: 0,
    providerNames: [],
    questionsCount: 0,
    prevQuestionsCount: 0,
    answeredCount: 0,
    blockedCount: 0,
    cleanRatePct: null,
    avgResponseMs: 0,
    mutationsCount: 0,
  };

  const activitySeries = overview?.activitySeries ?? [];
  const topicMix = overview?.topicMix ?? [];
  const connectedKeys = overview?.connectedKeys ?? [];
  const guardrails = overview?.guardrails ?? { blockedCount: 0, recentBlocked: [] };
  const recentCalls = overview?.recentCalls ?? [];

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
      await queryClient.invalidateQueries({ queryKey: ["ai-connect-overview"] });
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
      await queryClient.invalidateQueries({ queryKey: ["ai-connect-overview"] });
    } catch {
      toast.error("Failed to revoke key");
    } finally {
      setRevokingId(null);
    }
  }

  function handleCopyToken(val: string) {
    navigator.clipboard.writeText(val);
    setCopiedToken(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedToken(false), 2000);
  }

  function handlePromptClick(prompt: string) {
    const slug = params?.slug || "demo-academy";
    navigator.clipboard?.writeText(prompt).catch(() => {});
    toast.success("Prompt copied — opening AI Assistant");
    router.push(`/${slug}/ai`);
  }

  async function handleTestKey(token: string) {
    setTestingKey(true);
    setTestKeyResult(null);
    try {
      const res = await fetch("/api/proxy/ai-connect/mcp", {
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

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto pb-12 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-[family-name:var(--font-lexend)]">
            AI Connect
          </h1>
          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800">
            MCP
          </span>
        </div>

        {/* Time filter pill selector */}
        <div
          role="group"
          aria-label="Time range"
          className="inline-flex gap-[3px] rounded-[11px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-[4px] shadow-xs self-start sm:self-auto"
        >
          {(["7", "30", "90"] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`rounded-lg transition-colors text-[12.5px] font-semibold px-[12px] py-[6px] ${
                timeRange === range
                  ? "bg-[#0D9488] text-white shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
              style={
                timeRange === range
                  ? { background: "var(--action-primary, #0D9488)", color: "var(--action-on-primary, #FFFFFF)" }
                  : undefined
              }
            >
              {range} days
            </button>
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-[20px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-[24px_26px] mb-4 shadow-xs">
        <div className="relative grid gap-8 items-center grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.18fr)]">
          {/* Left Hero Content */}
          <div className="space-y-4 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0D9488] dark:text-teal-400 uppercase">
              <span className="size-2 rounded-full bg-[#0D9488] animate-pulse" />
              AI CONNECT · LIVE
            </div>

            <div>
              <h2 className="font-[family-name:var(--font-lexend)] font-semibold tracking-tight text-[32px] leading-[36px] text-[#0F172A] dark:text-white">
                Your office can just{" "}
                <span className="text-[#0D9488] dark:text-teal-400">ask.</span>
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mt-3">
                Connect Claude or ChatGPT and get instant answers from your own school data —{" "}
                <strong className="font-semibold text-slate-800 dark:text-slate-100">
                  read-only
                </strong>
                , scoped to each person, and every question logged.
              </p>
            </div>

            {/* Feature Tags */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50/60 dark:bg-teal-950/40 text-slate-700 dark:text-slate-300 border border-teal-200/70 dark:border-teal-800/70 text-xs font-medium">
                <ShieldCheck className="size-3.5 text-[#0D9488]" />
                Scoped access
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50/60 dark:bg-teal-950/40 text-slate-700 dark:text-slate-300 border border-teal-200/70 dark:border-teal-800/70 text-xs font-medium">
                <span className="font-bold text-xs text-[#0D9488]">₹</span>
                ₹ can be masked
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50/60 dark:bg-teal-950/40 text-slate-700 dark:text-slate-300 border border-teal-200/70 dark:border-teal-800/70 text-xs font-medium">
                <RotateCcw className="size-3.5 text-[#0D9488]" />
                Revoke anytime
              </div>
            </div>

            {/* Status Line */}
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {kpis.connectedAis} assistant{kpis.connectedAis === 1 ? "" : "s"} connected ·{" "}
              {kpis.answeredCount} answered ·{" "}
              <span className="text-[#0D9488] dark:text-teal-400 font-bold">
                {kpis.mutationsCount} ever changed
              </span>
            </p>

            {/* Brand Logos Row */}
            <div className="flex items-center gap-2.5 pt-1">
              <div className="size-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 shadow-xs flex items-center justify-center text-slate-900 dark:text-white">
                <ChatGPTMark size={18} fill="currentColor" />
              </div>
              <div className="size-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 shadow-xs flex items-center justify-center">
                <ClaudeMark size={20} />
              </div>
              <div className="size-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 shadow-xs flex items-center justify-center">
                <svg className="size-5" viewBox="0 0 24 24">
                  <defs>
                    <linearGradient id="gemini-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4285F4" />
                      <stop offset="35%" stopColor="#9B72CB" />
                      <stop offset="70%" stopColor="#D96570" />
                      <stop offset="100%" stopColor="#F4B400" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M12 2a10 10 0 0 0 2.5 7.5A10 10 0 0 0 22 12a10 10 0 0 0-7.5 2.5A10 10 0 0 0 12 22a10 10 0 0 0-2.5-7.5A10 10 0 0 0 2 12a10 10 0 0 0 7.5-2.5A10 10 0 0 0 12 2z"
                    fill="url(#gemini-grad)"
                  />
                </svg>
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
          <div className="w-full flex justify-end">
            <AIChatShowcase height={346} />
          </div>
        </div>
      </div>

      {/* 4 KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* Metric 1: Connected AIs */}
        <div className="rounded-[16px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-[18px] shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span className="flex size-6 items-center justify-center rounded-md bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400">
              <Radio className="size-3.5" />
            </span>
            Connected AIs
          </div>
          <div>
            <div className="text-[28px] font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)]">
              {isLoading ? "—" : kpis.connectedAis}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1 truncate">
              {kpis.providerNames.length > 0 ? kpis.providerNames.join(", ") : "No active keys"}
            </div>
          </div>
        </div>

        {/* Metric 2: Questions - [timeRange] days */}
        <div className="rounded-[16px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-[18px] shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span className="flex size-6 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <MessageSquare className="size-3.5" />
            </span>
            Questions · {timeRange} days
          </div>
          <div>
            <div className="text-[28px] font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)]">
              {isLoading ? "—" : kpis.questionsCount}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">{questionsDeltaText}</div>
          </div>
        </div>

        {/* Metric 3: Answered cleanly */}
        <div className="rounded-[16px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-[18px] shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span className="flex size-6 items-center justify-center rounded-md bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <ShieldCheck className="size-3.5" />
            </span>
            Answered cleanly
          </div>
          <div>
            <div className="text-[28px] font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)]">
              {isLoading ? "—" : kpis.cleanRatePct !== null ? `${kpis.cleanRatePct}%` : "—"}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              {kpis.answeredCount} of {kpis.questionsCount} · {kpis.blockedCount} blocked
            </div>
          </div>
        </div>

        {/* Metric 4: Avg response */}
        <div className="rounded-[16px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-[18px] shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span className="flex size-6 items-center justify-center rounded-md bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
              <Zap className="size-3.5" />
            </span>
            Avg response
          </div>
          <div>
            <div className="text-[28px] font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)]">
              {isLoading ? "—" : `${(kpis.avgResponseMs / 1000).toFixed(2)}s`}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">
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
          {/* Activity Over Time Card */}
          <div className="rounded-[16px] overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400">
                  <Activity className="size-4.5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)]">
                    Activity over time
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Questions per day · last {timeRange} days
                  </p>
                </div>
              </div>

              {/* Chart Legend */}
              <div className="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-teal-600" />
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
                    {isLoading ? "Loading activity..." : "No activity in this window"}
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
                          <div className="w-full max-w-[44px] h-0.5 rounded-t-sm bg-teal-500/20 dark:bg-slate-800" />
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
                              className="w-full bg-gradient-to-t from-teal-700 via-teal-500 to-teal-400"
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
          <div className="rounded-[16px] overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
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
                        className="h-full rounded-full bg-teal-500 transition-all duration-300"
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
          <div className="rounded-[16px] overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                  <KeyRound className="size-4.5" />
                </span>
                <div>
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
                className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:text-teal-700 hover:underline"
              >
                Manage keys
              </button>
            </div>

            {/* AI Connected List */}
            <div className="mt-5 space-y-3">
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
                    className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline"
                  >
                    + Create your first MCP key
                  </button>
                </div>
              ) : (
                connectedKeys.slice(0, 4).map((k) => (
                  <div
                    key={k.id}
                    className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ProviderBadge provider={k.provider} size={18} />
                      <div className="min-w-0">
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-white truncate">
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
                            ? "text-teal-600 dark:text-teal-400"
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
          <div className="rounded-[16px] overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400">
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
      <div className="rounded-[16px] overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 mb-4 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900">
              <span className="size-1.5 rounded-full bg-rose-500 animate-pulse" />
              LIVE
            </span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-[family-name:var(--font-lexend)]">
              See exactly what each AI reads
            </h3>
          </div>

          <button
            onClick={() => setLogsModalOpen(true)}
            className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:text-teal-700 flex items-center gap-1 hover:underline"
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
                  <div className="flex items-center gap-3 min-w-0">
                    <ProviderBadge provider={call.provider} size={16} />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {providerShortName(call.provider)} · {call.keyLabel} · {call.userName} —{" "}
                      <span className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                        {call.method}
                      </span>
                    </span>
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
                          : "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300 border-teal-200/70 dark:border-teal-800"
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
              className="text-left rounded-[16px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center gap-3.5 hover:border-teal-400/80 hover:shadow-xs transition-all cursor-pointer group"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400 group-hover:scale-105 transition-transform">
                <Sparkles className="size-4.5" />
              </span>
              <p className="text-xs sm:text-[13px] font-medium text-slate-800 dark:text-slate-200 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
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

      {/* Manage Keys Dialog */}
      <Dialog open={keysModalOpen} onOpenChange={setKeysModalOpen}>
        <DialogContent className="sm:max-w-[540px] p-0 overflow-hidden rounded-[20px] border-slate-200/90 dark:border-slate-800 gap-0">
          {/* Header */}
          <div className="px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/60">
            <DialogHeader className="space-y-1.5 text-left">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-xl bg-teal-50 text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-400 border border-teal-200/70 dark:border-teal-800/70">
                  <KeyRound className="size-4" />
                </span>
                <DialogTitle className="text-lg font-bold tracking-tight text-slate-900 dark:text-white font-[family-name:var(--font-lexend)]">
                  Manage AI Connect Keys
                </DialogTitle>
              </div>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Create read-only MCP keys for your team&apos;s AI assistants. Every request is scoped and logged.
              </DialogDescription>
            </DialogHeader>

            {/* Copyable MCP Endpoint Bar */}
            <div className="mt-3.5 flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950/60 px-3 py-2">
              <div className="min-w-0 flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 shrink-0">
                  MCP URL
                </span>
                <code className="text-[11px] font-mono text-slate-700 dark:text-slate-300 truncate">
                  {mcpEndpointUrl}
                </code>
              </div>
              <button
                type="button"
                onClick={() => handleCopyToken(mcpEndpointUrl)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-teal-700 dark:text-teal-300 bg-teal-50/80 dark:bg-teal-950/50 hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors shrink-0"
              >
                <Copy className="size-3" />
                Copy
              </button>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Create Key Form */}
            <form onSubmit={handleCreateKey} className="space-y-4">
              {/* Provider Selector Pills */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Assistant
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {PROVIDER_OPTIONS.map((opt) => {
                    const active = newProvider === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setNewProvider(opt.id)}
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border py-2.5 px-1.5 text-[11px] font-semibold transition-all ${
                          active
                            ? "border-[#0D9488] bg-teal-50/70 text-teal-800 dark:bg-teal-950/50 dark:text-teal-200 shadow-xs ring-1 ring-[#0D9488]/30"
                            : "border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
                        }`}
                      >
                        <ProviderBadge provider={opt.id} size={16} />
                        <span className="truncate max-w-full">
                          {opt.id === "custom" ? "Custom" : opt.short}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Label + Submit */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Key label (e.g. Office Mac, Principal Claude)"
                  className="flex-1 h-10 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15 transition-all"
                />
                <button
                  type="submit"
                  disabled={creatingKey}
                  className="h-10 px-4 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0f766e] disabled:opacity-60 shadow-xs transition-colors shrink-0 cursor-pointer"
                  style={{ background: "var(--action-primary, #0D9488)", color: "var(--action-on-primary, #FFFFFF)" }}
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
              <div className="rounded-xl border border-teal-200 bg-teal-50/70 dark:border-teal-800 dark:bg-teal-950/40 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-teal-800 dark:text-teal-200">
                    Copy this key now — it won&apos;t be shown again
                  </p>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300 shrink-0">
                    Read-only
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-[11px] font-mono bg-white dark:bg-slate-950 px-3 py-2 rounded-lg border border-teal-200/80 dark:border-teal-800 truncate text-slate-800 dark:text-slate-200">
                    {createdToken}
                  </code>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyToken(createdToken)}
                    className="h-8 rounded-lg border-teal-200 dark:border-teal-800 shrink-0"
                  >
                    {copiedToken ? (
                      <Check className="size-3.5 text-teal-600" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={testingKey}
                    onClick={() => handleTestKey(createdToken)}
                    className="h-8 rounded-lg border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-[11px] font-semibold shrink-0"
                  >
                    {testingKey ? <Loader2 className="size-3.5 animate-spin" /> : "Test key"}
                  </Button>
                </div>
                {testKeyResult && (
                  <p
                    className={`text-[11px] font-medium ${
                      testKeyResult.startsWith("Error:")
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-teal-700 dark:text-teal-300"
                    }`}
                  >
                    {testKeyResult}
                  </p>
                )}
              </div>
            )}

            {/* Existing Keys List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Issued keys ({connectedKeys.length})
                </span>
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2 pr-0.5">
                {connectedKeys.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-7 px-4 text-center space-y-1.5 bg-slate-50/40 dark:bg-slate-900/40">
                    <div className="mx-auto size-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                      <KeyRound className="size-4" />
                    </div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      No keys created yet
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      Choose an assistant above and give your key a label to get started.
                    </p>
                  </div>
                ) : (
                  connectedKeys.map((k) => (
                    <div
                      key={k.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <ProviderBadge provider={k.provider} size={16} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900 dark:text-white truncate">
                              {k.label}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                                k.status === "active"
                                  ? "bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300"
                                  : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                              }`}
                            >
                              {k.status === "active" ? "Active" : "Revoked"}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                            {k.keyPrefix}•••• · {k.callCount} call{k.callCount === 1 ? "" : "s"}
                          </div>
                        </div>
                      </div>
                      {k.status === "active" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={revokingId === k.id}
                          onClick={() => handleRevokeKey(k.id)}
                          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 border-rose-200/70 dark:border-rose-900/60 h-7 px-2.5 rounded-lg text-[11px] font-semibold shrink-0"
                        >
                          {revokingId === k.id ? "Revoking..." : "Revoke"}
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Call History Dialog */}
      <Dialog open={logsModalOpen} onOpenChange={setLogsModalOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>AI Connect Call History</DialogTitle>
            <DialogDescription>
              Read-only audit log of every MCP request in the last {timeRange} days.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-2">
            {(["all", "success", "blocked"] as const).map((st) => (
              <button
                key={st}
                onClick={() => setLogStatusFilter(st)}
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize border transition-colors ${
                  logStatusFilter === st
                    ? "bg-teal-600 text-white border-teal-600"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {loadingAllLogs ? (
              <div className="py-8 text-center text-xs text-slate-400">Loading call history...</div>
            ) : (allLogsData?.logs ?? []).length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No calls matching this filter.
              </div>
            ) : (
              (allLogsData?.logs ?? []).map((log) => (
                <div key={log.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProviderBadge provider={log.provider} size={15} />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {providerShortName(log.provider)} · {log.keyLabel} —{" "}
                        <span className="font-mono text-slate-500">{log.method}</span>
                      </div>
                      {log.blockReason && (
                        <div className="text-[11px] text-amber-600 dark:text-amber-400 truncate">
                          {log.blockReason}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-slate-400 font-mono text-[11px]">
                      {(log.durationMs / 1000).toFixed(2)}s
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        log.status === "blocked"
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                          : "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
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
