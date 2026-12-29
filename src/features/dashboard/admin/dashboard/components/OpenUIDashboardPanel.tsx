"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  LayoutDashboard,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { UndoActionButton } from "@/lib/undo-delete";
import {
  library as dashboardLibrary,
  ThemeProvider as DashboardThemeProvider,
} from "@openuidev/dashboard-library";
import {
  LiveArtifactRenderer,
  OpenUICloudProvider,
  useArtifactDelete,
  useArtifactList,
} from "@openuidev/react-ui/cloud";
import type { InterpreterFunction, InterpreterRequest } from "@openuidev/react-headless";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

export type OpenUIDashboardScope = "admin" | "students" | "teachers" | "fees";

export interface OpenUIDashboardPanelProps {
  scope?: OpenUIDashboardScope;
  title?: string;
  description?: string;
  placeholder?: string;
  editPlaceholder?: string;
  starterPrompts?: string[];
  initialPrompt?: string;
  onInitialPromptConsumed?: () => void;
}

const DEFAULT_ADMIN_STARTERS = [
  "Build an executive overview of our school: students, teachers, staff, attendance rate, and fee revenue this month",
  "Show the monthly attendance trend over the last 6 months and highlight how attendance is changing",
  "Show fee collection over the last 6 months alongside collected vs pending fees by category",
  "Show enrolled student distribution across all classes and sections",
];

function extractArtifactId(response: string | undefined): string | null {
  if (!response) return null;
  const idMatch = response.match(/"id"\s*:\s*"([^"]+)"/);
  return idMatch?.[1] ?? null;
}

function OpenUIDashboardWorkspace({
  scope,
  title,
  description,
  placeholder,
  editPlaceholder,
  starterPrompts,
  initialPrompt,
  onInitialPromptConsumed,
  interpreter,
}: OpenUIDashboardPanelProps & {
  scope: OpenUIDashboardScope;
  title: string;
  description: string;
  placeholder: string;
  editPlaceholder: string;
  starterPrompts: string[];
  interpreter: InterpreterFunction;
}) {
  const { resolvedTheme } = useTheme();
  const [prompt, setPrompt] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeResponse, setActiveResponse] = useState<string | undefined>(undefined);
  const [activeArtifactId, setActiveArtifactId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(() => new Set());
  const deleteTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const userStartedNewRef = useRef(false);

  const {
    artifacts: allArtifacts,
    isLoading: isLoadingList,
    refresh: refreshList,
  } = useArtifactList({ filter: { kind: "dashboard", limit: 25 } });
  const { deleteArtifact, isPending: isDeleting } = useArtifactDelete();

  const artifacts = useMemo(
    () => allArtifacts.filter((art) => !hiddenIds.has(art.id)),
    [allArtifacts, hiddenIds],
  );

  // Auto-select the newest generated dashboard by default instead of requiring a manual click
  useEffect(() => {
    if (
      !isCreating &&
      !activeArtifactId &&
      !activeResponse &&
      !initialPrompt?.trim() &&
      !userStartedNewRef.current &&
      artifacts.length > 0 &&
      artifacts[0]?.id
    ) {
      setActiveArtifactId(artifacts[0].id);
    }
  }, [artifacts, activeArtifactId, activeResponse, initialPrompt, isCreating]);

  const selectedId = activeArtifactId ?? extractArtifactId(activeResponse);
  const activeArtifact = artifacts.find((art) => art.id === selectedId) ?? null;
  const ranInitialPromptRef = useRef<string | null>(null);

  useEffect(() => {
    const trimmed = initialPrompt?.trim();
    if (!trimmed || ranInitialPromptRef.current === trimmed) return;
    ranInitialPromptRef.current = trimmed;
    void handleCreate(trimmed);
    onInitialPromptConsumed?.();
  }, [initialPrompt]);

  const handleSelectArtifact = (id: string) => {
    userStartedNewRef.current = false;
    setActiveResponse(undefined);
    setActiveArtifactId(id);
    setErrorMessage(null);
  };

  const handleStartNew = () => {
    userStartedNewRef.current = true;
    setActiveArtifactId(null);
    setActiveResponse(undefined);
    setErrorMessage(null);
  };

  const handleCreate = async (textOverride?: string) => {
    const value = (textOverride ?? prompt).trim();
    if (!value || isCreating) return;
    userStartedNewRef.current = false;
    setErrorMessage(null);
    setIsCreating(true);
    setActiveArtifactId(null);
    try {
      const res = await api.post<{ response: string; model?: string }>("/openui/create", {
        scope,
        prompt: value,
        title: value.length > 60 ? `${value.slice(0, 60)}…` : value,
      });
      setActiveResponse(res.response);
      const createdId = extractArtifactId(res.response);
      if (createdId) setActiveArtifactId(createdId);
      if (!textOverride) setPrompt("");
      toast.success("Live dashboard created");
      refreshList();
    } catch (err: any) {
      const msg = err?.message || "Could not create the dashboard.";
      setErrorMessage(msg);
      toast.error("Failed to create dashboard", { description: msg });
    } finally {
      setIsCreating(false);
    }
  };

  const handleEdit = async () => {
    const value = editPrompt.trim();
    if (!value || !selectedId || isEditing) return;
    setErrorMessage(null);
    setIsEditing(true);
    try {
      const res = await api.post<{ response: string; model?: string }>("/openui/edit", {
        scope,
        id: selectedId,
        prompt: value,
      });
      setActiveResponse(res.response);
      setEditPrompt("");
      toast.success("Dashboard updated");
      refreshList();
    } catch (err: any) {
      const msg = err?.message || "Could not update the dashboard.";
      setErrorMessage(msg);
      toast.error("Failed to update dashboard", { description: msg });
    } finally {
      setIsEditing(false);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const { id, title: targetTitle } = deleteTarget;
    const wasSelected = selectedId === id;
    const previousResponse = wasSelected ? activeResponse : undefined;
    const duration = 5000;
    setDeleteTarget(null);

    // Hide immediately while waiting for the Undo window to expire
    setHiddenIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    if (wasSelected) {
      setActiveArtifactId(null);
      setActiveResponse(undefined);
    }

    // Cancel any existing timer for this id
    const existing = deleteTimersRef.current.get(id);
    if (existing) clearTimeout(existing);

    let undone = false;
    let committed = false;

    const commitDelete = async () => {
      if (undone || committed) return;
      committed = true;
      const timer = deleteTimersRef.current.get(id);
      if (timer) {
        clearTimeout(timer);
        deleteTimersRef.current.delete(id);
      }
      try {
        await deleteArtifact(id);
        refreshList();
      } catch (err: any) {
        setHiddenIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        toast.error("Failed to delete dashboard", {
          description: err?.message || "Please try again.",
        });
      }
    };

    const timer = setTimeout(() => {
      void commitDelete();
    }, duration);

    deleteTimersRef.current.set(id, timer);

    const toastId = toast.success(`Deleted "${targetTitle}"`, {
      duration,
      action: (
        <UndoActionButton
          duration={duration}
          onUndo={() => {
            if (committed) return;
            undone = true;
            const t = deleteTimersRef.current.get(id);
            if (t) {
              clearTimeout(t);
              deleteTimersRef.current.delete(id);
            }
            setHiddenIds((prev) => {
              const next = new Set(prev);
              next.delete(id);
              return next;
            });
            if (wasSelected) {
              setActiveArtifactId(id);
              if (previousResponse) setActiveResponse(previousResponse);
            }
            toast.dismiss(toastId);
            toast.info("Dashboard restored");
          }}
        />
      ),
      onDismiss: () => {
        if (!undone) void commitDelete();
      },
      onAutoClose: () => {
        if (!undone) void commitDelete();
      },
    });
  };

  const themeMode = resolvedTheme === "dark" ? "dark" : "light";

  return (
    <div className="space-y-3 pb-12 sm:pb-16">
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 shadow-2xs overflow-hidden">
        <CardContent className="p-0">
          {/* Top header bar */}
          <div className="px-4 sm:px-5 pt-4 sm:pt-5 pb-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="size-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-100 dark:border-teal-900/60 text-teal-600 dark:text-teal-300 flex items-center justify-center shrink-0">
                <Sparkles className="size-4.5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-[15px] sm:text-base font-semibold text-foreground leading-tight tracking-tight">
                    {title}
                  </h3>
                  <span className="inline-flex items-center rounded-full bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800/70">
                    Live
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{description}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              {/* Quick dropdown switcher */}
              {artifacts.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-xl gap-1.5 flex-1 sm:flex-none min-w-0 max-w-full sm:max-w-[220px] px-3 text-xs font-medium cursor-pointer justify-between sm:justify-center"
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        <LayoutDashboard className="size-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                        <span className="truncate">
                          {activeArtifact?.title || `Switch (${artifacts.length})`}
                        </span>
                      </span>
                      <ChevronDown className="size-3.5 opacity-60 shrink-0" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-72">
                    <DropdownMenuLabel className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Saved Dashboards ({artifacts.length})
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <div className="max-h-64 overflow-y-auto">
                      {artifacts.map((art) => {
                        const isSelected = selectedId === art.id;
                        return (
                          <DropdownMenuItem
                            key={art.id}
                            onSelect={() => handleSelectArtifact(art.id)}
                            className="cursor-pointer flex items-center gap-2 py-2"
                          >
                            <LayoutDashboard
                              className={`size-3.5 shrink-0 ${
                                isSelected ? "text-teal-600 dark:text-teal-400" : "text-muted-foreground"
                              }`}
                            />
                            <span
                              className={`flex-1 truncate text-xs ${
                                isSelected ? "font-semibold text-foreground" : "text-foreground/85"
                              }`}
                            >
                              {art.title || "Untitled dashboard"}
                            </span>
                            {isSelected && (
                              <Check className="size-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={handleStartNew} className="cursor-pointer gap-2 text-xs font-medium">
                      <Plus className="size-3.5" />
                      Create new dashboard
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => refreshList()}
                disabled={isLoadingList}
                aria-label="Refresh saved dashboards"
                title="Refresh saved dashboards"
                className="h-9 w-9 rounded-xl cursor-pointer shrink-0"
              >
                <RefreshCw className={`size-3.5 ${isLoadingList ? "animate-spin" : ""}`} />
              </Button>

              {(activeArtifactId || activeResponse) && (
                <Button
                  type="button"
                  size="sm"
                  onClick={handleStartNew}
                  className="h-9 rounded-xl gap-1.5 px-3 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 cursor-pointer shrink-0"
                >
                  <Plus className="size-3.5" />
                  New
                </Button>
              )}
            </div>
          </div>

          {/* Prompt input row */}
          <div className="px-4 sm:px-5 pb-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleCreate();
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <div className="relative flex-1">
                <Sparkles className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/70" />
                <Input
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={placeholder}
                  disabled={isCreating}
                  className="h-10.5 pl-10 pr-3 rounded-xl bg-slate-50/70 dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-700 focus-visible:ring-teal-500/30"
                />
              </div>
              <Button
                type="submit"
                disabled={isCreating || !prompt.trim()}
                className="h-10.5 w-full sm:w-auto px-4 rounded-xl gap-2 shrink-0 font-medium bg-teal-600 hover:bg-teal-700 text-white disabled:bg-slate-200 disabled:text-slate-400 disabled:opacity-100 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 cursor-pointer"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Building...
                  </>
                ) : (
                  <>
                    <Send className="size-3.5" />
                    Generate
                  </>
                )}
              </Button>
            </form>
          </div>

          {/* Saved dashboard pill bar */}
          {artifacts.length > 0 && (
            <div className="border-t border-slate-100 dark:border-zinc-800/80 bg-slate-50/60 dark:bg-zinc-900/30 px-4 sm:px-5 py-2.5">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                <span className="text-[11px] font-semibold text-muted-foreground shrink-0 mr-1">
                  Saved ({artifacts.length})
                </span>
                {artifacts.map((art) => {
                  const isSelected = selectedId === art.id;
                  return (
                    <div
                      key={art.id}
                      className={`group inline-flex items-center gap-1 rounded-full border pl-2.5 pr-1.5 py-1 text-xs shrink-0 transition-all ${
                        isSelected
                          ? "border-teal-500/80 bg-teal-600 text-white shadow-xs"
                          : "border-slate-200/90 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 text-foreground/85 hover:border-teal-300 dark:hover:border-teal-700 hover:text-foreground"
                      }`}
                    >
                      <button
                    type="button"
                    onClick={() => handleSelectArtifact(art.id)}
                    className="flex items-center gap-1.5 cursor-pointer max-w-[180px] sm:max-w-[220px] truncate"
                    title={art.title || "Untitled dashboard"}
                  >
                        <LayoutDashboard
                          className={`size-3 shrink-0 ${
                            isSelected ? "text-teal-100" : "text-teal-600 dark:text-teal-400"
                          }`}
                        />
                        <span className={`truncate ${isSelected ? "font-semibold" : "font-medium"}`}>
                          {art.title || "Untitled dashboard"}
                        </span>
                      </button>
                      {art.isOwner && (
                        <button
                          type="button"
                          disabled={isDeleting}
                          aria-label={`Delete ${art.title || "dashboard"}`}
                          onClick={() =>
                            setDeleteTarget({
                              id: art.id,
                              title: art.title || "Untitled dashboard",
                            })
                          }
                          className={`ml-0.5 rounded-full p-1 transition-colors cursor-pointer ${
                            isSelected
                              ? "text-teal-100 hover:bg-teal-700 hover:text-white"
                              : "text-muted-foreground/60 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600 dark:hover:text-rose-400"
                          }`}
                        >
                          <Trash2 className="size-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Starter suggestions grid (when no active dashboard) */}
          {!activeResponse && !activeArtifactId && (
            <div className="border-t border-slate-100 dark:border-zinc-800/80 px-4 sm:px-5 py-4 bg-slate-50/40 dark:bg-zinc-900/20">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                Suggested dashboards
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {starterPrompts.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    disabled={isCreating}
                    onClick={() => handleCreate(starter)}
                    className="group flex items-start justify-between gap-2.5 text-left text-xs leading-relaxed p-3 rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-teal-300 dark:hover:border-teal-700 hover:bg-teal-50/40 dark:hover:bg-teal-950/20 text-foreground/90 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <span>{starter}</span>
                    <ArrowUpRight className="size-3.5 text-muted-foreground/50 group-hover:text-teal-600 dark:group-hover:text-teal-400 shrink-0 mt-0.5 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="px-4 sm:px-5 pb-4">
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
                {errorMessage}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {isCreating && !activeResponse && !activeArtifactId && (
        <Card className="py-0 gap-0 rounded-2xl border border-dashed border-teal-300 dark:border-teal-800">
          <CardContent className="py-12 flex flex-col items-center justify-center gap-3 text-center">
            <Loader2 className="size-7 text-teal-600 animate-spin" />
            <div>
              <p className="text-sm font-medium text-foreground">Building your live dashboard…</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                OpenUI is inspecting your live database tools and composing charts, metrics, and filters.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {(activeResponse || activeArtifactId) && (
        <div className="flex flex-col gap-4">
          <div className="block w-full min-w-0">
            <DashboardThemeProvider mode={themeMode}>
              <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 overflow-hidden shadow-2xs">
                <CardContent className="p-3 sm:p-4">
                  <LiveArtifactRenderer
                    key={`${scope}:${activeArtifactId ?? activeResponse ?? "openui-live"}`}
                    {...(activeResponse ? { response: activeResponse } : { id: activeArtifactId! })}
                    library={dashboardLibrary}
                    interpreter={interpreter}
                    preview={false}
                  />
                </CardContent>
              </Card>
            </DashboardThemeProvider>
          </div>

          {selectedId && (
            <Card className="py-0 gap-0 mt-1 rounded-2xl border border-slate-200/90 dark:border-zinc-800 shadow-2xs">
              <CardContent className="p-2.5 sm:p-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleEdit();
                  }}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                >
                  <div className="relative flex-1">
                    <Pencil className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground/70" />
                    <Input
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                      placeholder={editPlaceholder}
                      disabled={isEditing}
                      className="h-9.5 pl-9.5 pr-3 rounded-xl bg-slate-50/70 dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-700 focus-visible:ring-teal-500/30"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isEditing || !editPrompt.trim()}
                    className="h-9.5 w-full sm:w-auto px-4 rounded-xl gap-1.5 shrink-0 text-xs font-medium bg-teal-600 hover:bg-teal-700 text-white disabled:bg-slate-200 disabled:text-slate-400 disabled:opacity-100 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 cursor-pointer"
                  >
                    {isEditing ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Pencil className="size-3.5" />
                        Update dashboard
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      )}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete dashboard?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                &ldquo;{deleteTarget?.title}&rdquo;
              </span>
              ? You will have 5 seconds to undo from the notification after deleting.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function OpenUIDashboardPanel({
  scope = "admin",
  title = "OpenUI Live Admin Dashboard",
  description = "Ask for any view of your school data. Dashboards load live metrics directly from your database.",
  placeholder = "e.g. Build an executive overview of students, attendance rate, and fee collection...",
  editPlaceholder = "Ask for a change to this dashboard (e.g. 'Add a table comparing pending vs collected fees by type')...",
  starterPrompts = DEFAULT_ADMIN_STARTERS,
  initialPrompt,
  onInitialPromptConsumed,
}: OpenUIDashboardPanelProps = {}) {
  const tokenSource = useMemo(
    () => async () => {
      const res = await api.post<{ token: string; expires_at: number }>("/openui/frontend-token", {
        scope,
      });
      if (!res?.token) {
        throw new Error("Could not create an OpenUI frontend token.");
      }
      return res.token;
    },
    [scope],
  );

  const interpreter = useMemo<InterpreterFunction>(
    () => async (request: InterpreterRequest) => {
      const res = await api.post<{ result: unknown; error?: { message?: string } }>(
        "/openui/interpreter",
        { ...request, scope },
      );
      if (res && typeof res === "object" && "error" in res && res.error?.message) {
        throw new Error(res.error.message);
      }
      return res.result;
    },
    [scope],
  );

  return (
    <OpenUICloudProvider key={scope} token={tokenSource}>
      <OpenUIDashboardWorkspace
        key={scope}
        scope={scope}
        title={title}
        description={description}
        placeholder={placeholder}
        editPlaceholder={editPlaceholder}
        starterPrompts={starterPrompts}
        initialPrompt={initialPrompt}
        onInitialPromptConsumed={onInitialPromptConsumed}
        interpreter={interpreter}
      />
    </OpenUICloudProvider>
  );
}
