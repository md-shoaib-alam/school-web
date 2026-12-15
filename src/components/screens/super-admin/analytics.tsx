"use client";

import { API_BASE, apiFetch } from "@/lib/api";
import { useState, useEffect, useCallback, useRef } from "react";
import {
  Activity,
  Database,
  Clock,
  Layers,
  HardDrive,
  Zap,
  RefreshCw,
  Box,
  Server,
  Cpu,
  Wifi,
  Cloud,
  Code,
  Shield,
  Users,
  Building2,
  CreditCard,
  Workflow,
  AlertCircle,
  Gauge,
  Globe,
  Lightbulb,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";

export function SuperAdminAnalytics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [clientLatencyMs, setClientLatencyMs] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState("");
  const isFetchingRef = useRef(false);

  const fetchHealth = useCallback(async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    setLoading(true);
    const reqStart = performance.now();
    try {
      const res = await apiFetch("/api/v1/health", { cache: "no-store" });
      const totalClientMs = Math.round(performance.now() - reqStart);
      // Health check returns 503 when degraded/disconnected, but still sends the payload
      if (res.status === 200 || res.status === 503) {
        const json = await res.json();
        setData(json);
        setClientLatencyMs(totalClientMs);
        setLastChecked(new Date().toLocaleTimeString());
        setError(null);
      } else {
        throw new Error(`Server returned status ${res.status}`);
      }
    } catch (err: any) {
      console.error("Failed to fetch health data:", err);
      setError(err.message || "Failed to load system performance metrics.");
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      void fetchHealth();
    });
    return () => cancelAnimationFrame(id);
  }, [fetchHealth]);

  const formatUptime = (seconds: number) => {
    if (!seconds) return "0m";
    const m = Math.floor(seconds / 60);
    const h = Math.floor(m / 60);
    const d = Math.floor(h / 24);
    if (d > 0) return `${d}d ${h % 24}h`;
    if (h > 0) return `${h}h ${m % 60}m`;
    return `${m}m`;
  };

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <Skeleton className="h-7 w-64 rounded-md" />
            <Skeleton className="h-4 w-96 rounded-md" />
          </div>
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
        <div className="flex items-center justify-between px-4 py-3 bg-card border rounded-lg shadow-sm">
          <div className="flex items-center gap-2">
            <Skeleton className="size-2 rounded-full" />
            <Skeleton className="h-4 w-32 rounded-md" />
          </div>
          <Skeleton className="h-3 w-40 rounded-md" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="p-4 rounded-xl border bg-card shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3.5 w-24 rounded-md" />
                <Skeleton className="size-7 rounded-lg" />
              </div>
              <Skeleton className="h-7 w-20 rounded-md" />
              <Skeleton className="h-3 w-28 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="border-red-200 dark:border-red-700 bg-red-50 dark:bg-red-900/30 max-w-md w-full rounded-3xl overflow-hidden shadow-lg">
          <CardContent className="p-8 text-center text-red-600">
            <div className="size-16 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="size-8" />
            </div>
            <p className="text-xl font-semibold mb-2">Metrics Fetch Failed</p>
            <p className="text-sm font-medium opacity-80 mb-6">
              {error}
            </p>
            <Button
              variant="outline"
              onClick={fetchHealth}
            >
              Retry Connection
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const services = data?.services || {};
  const memory = data?.memory || {};
  const pool = data?.pool || {};
  const server = data?.server || {};
  const records = services?.database?.records || {};
  const breakdown = data?.latencyBreakdown || {};
  const apiTotalMs = typeof server?.totalLatencyMs === "number" ? server.totalLatencyMs : 0;
  const proxyNetworkMs = Math.max(0, clientLatencyMs - apiTotalMs);

  const coreMetrics = [
    { label: "System Uptime", value: formatUptime(data?.uptime), sub: null, icon: <Clock className="size-4" />, color: "text-emerald-600" },
    { label: "Server Latency", value: server?.totalLatency || "0ms", sub: clientLatencyMs ? `End-to-End: ${clientLatencyMs}ms` : null, icon: <Activity className="size-4" />, color: "text-blue-600" },
    { label: "Memory (RSS)", value: memory?.rss || "0 MB", sub: null, icon: <Cpu className="size-4" />, color: "text-violet-600" },
    { label: "Node Version", value: server?.nodeVersion || "N/A", sub: null, icon: <Code className="size-4" />, color: "text-amber-600" },
  ];

  const isProxied = API_BASE === "/api/proxy";
  const latencyLayers = [
    {
      label: isProxied ? "Browser ↔ Next.js Proxy" : "Browser ↔ API Network",
      detail: isProxied ? "Client network + Next.js /api/proxy hop" : "Direct HTTPS round-trip to API server",
      ms: proxyNetworkMs,
      color: "bg-sky-500",
    },
    {
      label: "API Server Processing",
      detail: `Handler overhead • Event loop lag ${breakdown?.eventLoopLagMs ?? server?.eventLoopLagMs ?? 0}ms`,
      ms: breakdown?.serverProcessingMs ?? server?.serverProcessingMs ?? 0,
      color: "bg-indigo-500",
    },
    {
      label: "Database (PostgreSQL)",
      detail: `Ping (SELECT 1): ${breakdown?.database?.pingMs ?? services?.database?.pingMs ?? 0}ms • Query: ${breakdown?.database?.queryMs ?? services?.database?.queryMs ?? 0}ms • Pool: ${breakdown?.database?.poolMs ?? services?.database?.poolMs ?? 0}ms`,
      ms: breakdown?.database?.totalMs ?? services?.database?.latencyMs ?? 0,
      color: "bg-[#0D9488]",
    },
    {
      label: "Redis Cache (Live Probe)",
      detail: `PING: ${breakdown?.redis?.pingMs ?? services?.redis?.pingMs ?? 0}ms • SET/GET/DEL: ${breakdown?.redis?.writeReadMs ?? services?.redis?.writeReadMs ?? 0}ms`,
      ms: breakdown?.redis?.totalMs ?? services?.redis?.totalMs ?? services?.redis?.latencyMs ?? 0,
      color: "bg-amber-500",
    },
    {
      label: "Storage (R2)",
      detail: services?.storage?.error ? `Error: ${services.storage.error}` : "Live ListObjectsV2 probe (uncached)",
      ms: breakdown?.storageMs ?? services?.storage?.latencyMs ?? 0,
      color: services?.storage?.status === "error" ? "bg-rose-500" : "bg-violet-500",
    },
  ];
  const maxLayerMs = Math.max(1, clientLatencyMs, ...latencyLayers.map((l) => l.ms));
  const hints: Array<{ target: string; severity: "good" | "warn" | "critical"; title: string; detail: string }> =
    Array.isArray(breakdown?.hints) ? breakdown.hints : [];

  const getStatusTone = (status: string | undefined): "positive" | "negative" | "warning" | "neutral" => {
    if (!status) return "neutral";
    const s = status.toLowerCase();
    if (s === "operational" || s === "healthy" || s === "connected") return "positive";
    if (s === "degraded") return "warning";
    if (s === "down" || s === "error" || s === "disconnected") return "negative";
    return "neutral";
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
            <Activity className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            System Performance
          </h1>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-9 px-3.5 rounded-full text-xs font-semibold gap-1.5 border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-[#E6F4F1]/60 hover:text-[#0F766E] shadow-2xs cursor-pointer"
          onClick={fetchHealth}
          disabled={loading}
        >
          <RefreshCw className={loading ? "size-3.5 animate-spin" : "size-3.5"} />
          <span className="hidden xs:inline">Sync</span>
        </Button>
      </div>

      {/* Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
        <div className="flex items-center gap-2">
          <span className={`size-2 rounded-full shrink-0 ${data?.status === "healthy" ? "bg-emerald-500" : "bg-amber-500"}`} />
          <span className="text-xs font-semibold text-muted-foreground">Status</span>
          <StatusBadge tone={getStatusTone(data?.status)}>
            {data?.status || "unknown"}
          </StatusBadge>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-mono">
          <span className="inline-flex items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] px-2 py-0.5 text-[10px] font-sans font-semibold uppercase">
            {server?.environment || "N/A"}
          </span>
          <span className="tabular-nums">{lastChecked}</span>
        </div>
      </div>

      {/* Core Metrics Grid (2x2 on mobile, 4 on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {coreMetrics.map((metric) => (
          <Card key={metric.label} className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
            <CardContent className="p-3.5 sm:p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className={`size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 flex items-center justify-center shrink-0 ${metric.color}`}>
                  {metric.icon}
                </span>
                <span className="text-[11px] font-semibold text-muted-foreground truncate">
                  {metric.label}
                </span>
              </div>
              <div className="text-lg sm:text-2xl font-bold text-foreground tracking-tight tabular-nums leading-none">
                {metric.value}
              </div>
              {metric.sub && (
                <div className="text-[10.5px] font-mono text-muted-foreground tabular-nums">
                  {metric.sub}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Live Latency Breakdown & Optimization Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 items-start">
        <Card className="lg:col-span-2 py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <CardHeader className="px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <span className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                <Gauge className="size-3.5" />
              </span>
              Live Latency Breakdown
            </CardTitle>
            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[10px] font-semibold whitespace-nowrap">
                <span className="sm:hidden">Live Probe</span>
                <span className="hidden sm:inline">Uncached Live Probe</span>
              </span>
              {breakdown?.bottleneck?.label && (
                <span className="hidden sm:inline-flex items-center rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 px-2 py-0.5 text-[10px] font-mono font-semibold">
                  Slowest: {breakdown.bottleneck.label} ({breakdown.bottleneck.latencyMs}ms)
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-3.5">
            {latencyLayers.map((layer) => {
              const pct = Math.min(100, Math.max(layer.ms > 0 ? 3 : 0, Math.round((layer.ms / maxLayerMs) * 100)));
              const msTone =
                layer.ms >= 200
                  ? "text-rose-600 dark:text-rose-400"
                  : layer.ms >= 80
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-emerald-600 dark:text-emerald-400";
              return (
                <div key={layer.label} className="space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground">{layer.label}</p>
                      <p className="text-[11px] text-muted-foreground break-words leading-snug">{layer.detail}</p>
                    </div>
                    <span className={`font-mono text-xs font-bold tabular-nums shrink-0 ${msTone}`}>
                      {layer.ms}ms
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${layer.color} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span>Note: Database, Redis, and Storage probes run in parallel on the API server.</span>
              <span className="font-mono font-semibold text-foreground tabular-nums">
                End-to-End: {clientLatencyMs}ms (API: {apiTotalMs}ms + Proxy/Net: {proxyNetworkMs}ms)
              </span>
            </div>
          </CardContent>
        </Card>

        {/* How to Improve Latency */}
        <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <CardHeader className="px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <span className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                <Lightbulb className="size-3.5" />
              </span>
              How to Improve Latency
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 space-y-2.5">
            {hints.map((hint, idx) => (
              <div
                key={idx}
                className={`rounded-xl border p-3 space-y-1 ${
                  hint.severity === "critical"
                    ? "border-rose-200/80 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20"
                    : hint.severity === "warn"
                    ? "border-amber-200/80 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20"
                    : "border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  {hint.severity === "critical" ? (
                    <AlertCircle className="size-3.5 text-rose-600 shrink-0" />
                  ) : hint.severity === "warn" ? (
                    <AlertTriangle className="size-3.5 text-amber-600 shrink-0" />
                  ) : (
                    <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" />
                  )}
                  <span>{hint.title}</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{hint.detail}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 items-start">
        {/* Service Connectivity */}
        <Card className="lg:col-span-2 py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <CardHeader className="px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <span className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                <Wifi className="size-3.5" />
              </span>
              Service Connectivity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              {
                label: "API Server",
                status: services?.server?.status || "connected",
                latency: services?.server?.latency || `${breakdown?.serverProcessingMs ?? 0}ms`,
                sub: `Event loop lag: ${services?.server?.eventLoopLagMs ?? breakdown?.eventLoopLagMs ?? 0}ms`,
                icon: <Server className="size-4" />,
              },
              {
                label: isProxied ? "Next.js Proxy" : "API Network",
                status: clientLatencyMs > 0 ? "connected" : "unknown",
                latency: `${proxyNetworkMs}ms`,
                sub: isProxied ? "Browser ↔ /api/proxy hop" : "Direct Browser ↔ API RTT",
                icon: <Globe className="size-4" />,
              },
              {
                label: "Database",
                status: services?.database?.status,
                latency: services?.database?.latency,
                sub: services?.database?.queryMs !== undefined ? `Query: ${services.database.queryMs}ms • Pool: ${services.database.poolMs ?? 0}ms` : undefined,
                icon: <Database className="size-4" />,
              },
              {
                label: "Redis Cache",
                status: services?.redis?.status,
                latency: services?.redis?.latency,
                sub: services?.redis?.writeReadMs !== undefined ? `SET/GET/DEL: ${services.redis.writeReadMs}ms` : undefined,
                icon: <Zap className="size-4" />,
              },
              {
                label: "Razorpay",
                status: services?.razorpay?.status,
                latency: services?.razorpay?.latency,
                icon: <CreditCard className="size-4" />,
              },
              {
                label: "BullMQ Queues",
                status: services?.bullmq?.status,
                latency: services?.bullmq?.latency,
                icon: <Workflow className="size-4" />,
              },
              {
                label: "Firebase (FCM)",
                status: services?.firebase?.status,
                latency: services?.firebase?.latency,
                sub: services?.firebase?.serviceAccountName,
                icon: <Cloud className="size-4" />,
              },
              {
                label: "Storage (R2)",
                status: services?.storage?.status,
                latency: services?.storage?.latency,
                sub: services?.storage?.error,
                icon: <Box className="size-4" />,
              },
            ].map((svc, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-slate-200/70 dark:border-zinc-800 bg-slate-50/40 dark:bg-zinc-800/20"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`size-8 rounded-full flex items-center justify-center shrink-0 ${
                      svc.status === "connected"
                        ? "bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]"
                        : "bg-slate-100 dark:bg-zinc-800 text-muted-foreground"
                    }`}
                  >
                    {svc.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-[13px] font-bold text-foreground truncate">{svc.label}</p>
                    {svc.sub && <p className="text-[10.5px] text-muted-foreground truncate">{svc.sub}</p>}
                  </div>
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <StatusBadge tone={getStatusTone(svc.status)} className="text-[10.5px]">
                    {svc.status || "offline"}
                  </StatusBadge>
                  {svc.latency && (
                    <span className="text-[10.5px] font-mono text-muted-foreground mt-0.5 tabular-nums">
                      {svc.latency}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Platform Statistics */}
        <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <CardHeader className="px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <span className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                <Shield className="size-3.5" />
              </span>
              Platform Records
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-slate-100 dark:divide-zinc-800/80">
            {[
              { label: "schools", value: records?.schools, icon: <Building2 className="size-3.5 text-muted-foreground" /> },
              { label: "users", value: records?.users, icon: <Users className="size-3.5 text-muted-foreground" /> },
            ].map((stat) => (
              <div key={stat.label} className="flex justify-between items-center px-4 py-3">
                <div className="flex items-center gap-2 font-mono text-[11.5px] text-slate-500 dark:text-zinc-400">
                  {stat.icon}
                  {stat.label}
                </div>
                <span className="font-mono text-sm font-bold text-foreground tabular-nums">
                  {(stat.value || 0).toLocaleString()}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Memory Allocation */}
        <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <CardHeader className="px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <span className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                <HardDrive className="size-3.5" />
              </span>
              Memory Allocation
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3.5">
            {(() => {
              const parseMB = (val: string) => {
                if (!val) return 0;
                const num = parseInt(val.replace(/[^\d]/g, ""), 10);
                return isNaN(num) ? 0 : num;
              };
              const rssVal = parseMB(memory?.rss) || 1;
              const getPercent = (val: string) => {
                const num = parseMB(val);
                return `${Math.min(100, Math.max(2, Math.round((num / rssVal) * 100)))}%`;
              };
              return [
                { label: "Heap Used", value: memory?.heapUsed, percent: getPercent(memory?.heapUsed), color: "bg-[#0D9488]" },
                { label: "Heap Total", value: memory?.heapTotal, percent: getPercent(memory?.heapTotal), color: "bg-sky-500" },
                { label: "External", value: memory?.external, percent: getPercent(memory?.external), color: "bg-amber-500" },
              ].map((mem) => (
                <div key={mem.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-muted-foreground">{mem.label}</span>
                    <span className="font-mono text-foreground tabular-nums">{mem.value}</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div className={`h-full ${mem.color} rounded-full transition-all duration-500`} style={{ width: mem.percent }} />
                  </div>
                </div>
              ));
            })()}
          </CardContent>
        </Card>

        {/* Connection Pool */}
        <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <CardHeader className="px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <span className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                <Layers className="size-3.5" />
              </span>
              Connection Pool
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-slate-100 dark:divide-zinc-800/80">
            <div className="flex justify-between items-center px-4 py-2.5 text-xs">
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">active / max</span>
              <span className="font-mono font-bold text-foreground tabular-nums">{pool?.active} / {pool?.max}</span>
            </div>
            <div className="flex justify-between items-center px-4 py-2.5 text-xs">
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">idle / waiting</span>
              <span className="font-mono font-bold text-foreground tabular-nums">{pool?.idle} / {pool?.waiting}</span>
            </div>
            <div className="flex justify-between items-center px-4 py-2.5 text-xs">
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">total</span>
              <span className="font-mono font-bold text-foreground tabular-nums">{pool?.totalCount}</span>
            </div>
          </CardContent>
        </Card>

        {/* Runtime Environment */}
        <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <CardHeader className="px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <span className="size-7 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                <Server className="size-3.5" />
              </span>
              Runtime Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-slate-100 dark:divide-zinc-800/80">
            <div className="flex justify-between items-center px-4 py-2.5 text-xs">
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">platform</span>
              <span className="font-mono font-bold text-foreground uppercase">{server?.platform || "Unknown"}</span>
            </div>
            <div className="flex justify-between items-center px-4 py-2.5 text-xs">
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">runtime</span>
              <span className="font-mono font-bold text-foreground">{server?.runtime || server?.nodeVersion || "N/A"}</span>
            </div>
            <div className="flex justify-between items-center px-4 py-2.5 text-xs">
              <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">env</span>
              <span className="font-mono font-bold text-foreground capitalize">{server?.environment || "N/A"}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
