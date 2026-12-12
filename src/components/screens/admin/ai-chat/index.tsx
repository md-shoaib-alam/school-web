"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUp,
  Link2,
  MessageSquare,
  PanelLeft,
  PanelLeftClose,
  Pin,
  PinOff,
  Plug,
  Plus,
  Sparkles,
  Trash2,
  Loader2,
} from "lucide-react";
import {
  AiOrb,
  AI_ORB_LABELS,
  orbStateFor,
  type AgentActivity,
} from "@/components/ui/ai-orb";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";
import { toast } from "sonner";
import AiConnectModal from "./AiConnectModal";

interface AiConversationItem {
  id: string;
  title: string;
  isPinned?: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AiMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

/** The Inkwelly asterisk brand mark, same path the login header uses. */
function InkwellyMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M12 2a1.5 1.5 0 0 1 1.5 1.5v3.636l2.571-2.571a1.5 1.5 0 1 1 2.122 2.121L15.621 9.257H19.25a1.5 1.5 0 1 1 0 3h-3.629l2.571 2.571a1.5 1.5 0 1 1-2.121 2.122L13.5 14.379v3.621a1.5 1.5 0 1 1-3 0v-3.621l-2.571 2.571a1.5 1.5 0 1 1-2.122-2.121L8.379 12.257H4.75a1.5 1.5 0 1 1 0-3h3.629L5.808 6.686a1.5 1.5 0 1 1 2.121-2.122L10.5 7.136V3.5A1.5 1.5 0 0 1 12 2z" />
    </svg>
  );
}

const FALLBACK_REPLY =
  "No assistant is connected yet. Connect one under AI Connect (MCP) to bring your own model, and I can answer here.";

const SIDEBAR_W = 280;

export function AdminAiChat() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { currentTenantId, currentTenantName, currentUser } = useAppStore();

  const aiBasePath = (() => {
    const clean = (pathname || "").replace(/\/+$/, "");
    const idx = clean.indexOf("/ai");
    return idx >= 0 ? clean.slice(0, idx + "/ai".length) : clean;
  })();

  const routeConversationId = (() => {
    const clean = (pathname || "").replace(/\/+$/, "");
    if (!clean.startsWith(aiBasePath + "/")) return null;
    const rest = clean.slice(aiBasePath.length + 1).split("/")[0];
    return rest || null;
  })();

  const connectHref = aiBasePath.replace(/\/ai$/, "/ai-connect");

  const [open, setOpen] = useState(true);
  const [connectOpen, setConnectOpen] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    routeConversationId
  );
  const activeConversationIdRef = useRef<string | null>(routeConversationId);
  activeConversationIdRef.current = activeConversationId;
  const [promptInput, setPromptInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [agentActivity, setAgentActivity] = useState<AgentActivity | undefined>(undefined);
  const [optimisticMessages, setOptimisticMessages] = useState<AiMessageItem[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<AiConversationItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string>("auto");
  const threadEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync state when URL changes (e.g. clicking a conversation or browser back/forward)
  useEffect(() => {
    if (routeConversationId && routeConversationId !== activeConversationIdRef.current) {
      activeConversationIdRef.current = routeConversationId;
      setActiveConversationId(routeConversationId);
    }
  }, [routeConversationId]);

  // Reset active conversation only when tenant/user actually changes (never on initial mount)
  const prevTenantUserRef = useRef<string | null>(null);
  useEffect(() => {
    const key = `${currentTenantId || ""}:${currentUser?.id || ""}`;
    if (prevTenantUserRef.current !== null && prevTenantUserRef.current !== key) {
      activeConversationIdRef.current = null;
      setActiveConversationId(null);
      setOptimisticMessages([]);
      setPromptInput("");
    }
    prevTenantUserRef.current = key;
  }, [currentTenantId, currentUser?.id]);

  // Fetch enabled AI providers & monthly token quota for this school
  const { data: aiStatus } = useQuery<{
    month: string;
    monthlyTokenLimit: number;
    tokensUsed: number;
    aiEnabled: boolean;
    providers: Array<{ provider: string; label: string; model: string }>;
  }>({
    queryKey: ["ai-chat-status", currentTenantId],
    enabled: Boolean(currentTenantId),
    queryFn: async () => {
      const res = await apiFetch("/api/ai-chat/status");
      if (!res.ok) {
        return { month: "", monthlyTokenLimit: 0, tokensUsed: 0, aiEnabled: true, providers: [] };
      }
      return res.json();
    },
  });

  // Fetch conversations strictly scoped to currentTenantId + currentUser
  const { data: conversations = [] } = useQuery<AiConversationItem[]>({
    queryKey: ["ai-chat-conversations", currentTenantId, currentUser?.id],
    enabled: Boolean(currentTenantId && currentUser?.id),
    queryFn: async () => {
      const res = await apiFetch("/api/ai-chat/conversations");
      if (!res.ok) return [];
      const json = await res.json();
      return Array.isArray(json.conversations) ? json.conversations : [];
    },
  });

  // Fetch messages for selected conversation
  const { data: threadData, isLoading: loadingThread } = useQuery<{
    conversation: AiConversationItem;
    messages: AiMessageItem[];
  } | null>({
    queryKey: ["ai-chat-thread", currentTenantId, activeConversationId],
    enabled: Boolean(currentTenantId && activeConversationId),
    queryFn: async () => {
      const res = await apiFetch(`/api/ai-chat/conversations/${activeConversationId}`);
      if (!res.ok) return null;
      return res.json();
    },
  });

  const messages = threadData?.messages?.length ? threadData.messages : optimisticMessages;

  // Keep browser tab title showing only "<School Name> | SchoolSaaS"
  useEffect(() => {
    if (currentTenantName) {
      document.title = `${currentTenantName} | SchoolSaaS`;
    }
  }, [currentTenantName, activeConversationId]);

  useEffect(() => {
    if (messages.length > 0 || isSending) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length, isSending]);

  const orbState = orbStateFor({
    status: isSending ? "submitted" : "ready",
    activity: agentActivity,
    hasDraft: Boolean(promptInput.trim()),
    hasAnswered: messages.length > 0,
  });

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = promptInput.trim();
    if (!text || isSending) return;

    setIsSending(true);
    setAgentActivity(undefined);
    setPromptInput("");

    const tempUserMsg: AiMessageItem = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setOptimisticMessages((prev) => [...(threadData?.messages ?? prev), tempUserMsg]);

    const currentConvId = activeConversationIdRef.current;

    try {
      if (!currentConvId) {
        const res = await apiFetch("/api/ai-chat/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: text,
            provider: selectedProvider !== "auto" ? selectedProvider : undefined,
          }),
        });
        if (res.ok) {
          const json = await res.json();
          if (json?.conversation?.id) {
            const newId = json.conversation.id as string;
            activeConversationIdRef.current = newId;
            setActiveConversationId(newId);
            queryClient.setQueryData(
              ["ai-chat-thread", currentTenantId, newId],
              { conversation: json.conversation, messages: json.messages || [] }
            );
            if (typeof window !== "undefined") {
              window.history.replaceState(null, "", `${aiBasePath}/${newId}`);
            }
          }
          setOptimisticMessages([]);
          queryClient.invalidateQueries({
            queryKey: ["ai-chat-conversations", currentTenantId, currentUser?.id],
          });
          queryClient.invalidateQueries({
            queryKey: ["ai-chat-status", currentTenantId],
          });
        } else {
          setOptimisticMessages((prev) => [
            ...prev,
            {
              id: `temp-ai-${Date.now()}`,
              role: "assistant",
              content: FALLBACK_REPLY,
              createdAt: new Date().toISOString(),
            },
          ]);
        }
      } else {
        const res = await apiFetch(`/api/ai-chat/conversations/${currentConvId}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: text,
            provider: selectedProvider !== "auto" ? selectedProvider : undefined,
          }),
        });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json?.messages)) {
            queryClient.setQueryData(
              ["ai-chat-thread", currentTenantId, currentConvId],
              (old: { conversation: AiConversationItem; messages: AiMessageItem[] } | null | undefined) => ({
                conversation: json.conversation || old?.conversation,
                messages: [...(old?.messages ?? []), ...json.messages],
              })
            );
          }
          setOptimisticMessages([]);
          await Promise.all([
            queryClient.invalidateQueries({
              queryKey: ["ai-chat-thread", currentTenantId, currentConvId],
            }),
            queryClient.invalidateQueries({
              queryKey: ["ai-chat-conversations", currentTenantId, currentUser?.id],
            }),
            queryClient.invalidateQueries({
              queryKey: ["ai-chat-status", currentTenantId],
            }),
          ]);
        } else {
          setOptimisticMessages((prev) => [
            ...prev,
            {
              id: `temp-ai-${Date.now()}`,
              role: "assistant",
              content: FALLBACK_REPLY,
              createdAt: new Date().toISOString(),
            },
          ]);
        }
      }
    } catch {
      setOptimisticMessages((prev) => [
        ...prev,
        {
          id: `temp-ai-${Date.now()}`,
          role: "assistant",
          content: FALLBACK_REPLY,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      const res = await apiFetch(`/api/ai-chat/conversations/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        if (activeConversationId === deleteTarget.id) {
          setActiveConversationId(null);
          setOptimisticMessages([]);
          router.push(aiBasePath, { scroll: false });
        }
        queryClient.invalidateQueries({
          queryKey: ["ai-chat-conversations", currentTenantId, currentUser?.id],
        });
      }
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleTogglePin = async (conv: AiConversationItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextPinned = !conv.isPinned;
    const qKey = ["ai-chat-conversations", currentTenantId, currentUser?.id];
    const previous = queryClient.getQueryData<AiConversationItem[]>(qKey);

    // Optimistic update so pinned state responds immediately
    queryClient.setQueryData<AiConversationItem[]>(qKey, (old = []) =>
      old.map((c) => (c.id === conv.id ? { ...c, isPinned: nextPinned } : c))
    );

    try {
      const res = await apiFetch(`/api/ai-chat/conversations/${conv.id}/pin`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPinned: nextPinned }),
      });
      if (!res.ok) {
        queryClient.setQueryData(qKey, previous);
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Failed to update pin");
        return;
      }
      queryClient.invalidateQueries({ queryKey: qKey });
      toast.success(nextPinned ? "Chat pinned" : "Chat unpinned");
    } catch {
      queryClient.setQueryData(qKey, previous);
      toast.error("Failed to update pin");
    }
  };

  const pinnedConversations = conversations.filter((c) => c.isPinned);
  const recentConversations = conversations.filter((c) => !c.isPinned);

  const renderConversationRow = (conv: AiConversationItem) => {
    const isActive = activeConversationId === conv.id;
    return (
      <div
        key={conv.id}
        onClick={() => handleSelectConversation(conv.id)}
        className={`group flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
          isActive
            ? "bg-sidebar-accent text-foreground"
            : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
        }`}
      >
        {conv.isPinned ? (
          <Pin className="size-3.5 shrink-0 text-brand" />
        ) : (
          <MessageSquare className="size-3.5 shrink-0 opacity-70" />
        )}
        <span className="flex-1 truncate">{conv.title}</span>
        <button
          type="button"
          aria-label={conv.isPinned ? "Unpin conversation" : "Pin conversation"}
          title={conv.isPinned ? "Unpin" : "Pin"}
          onClick={(e) => handleTogglePin(conv, e)}
          className="opacity-50 group-hover:opacity-100 p-1 rounded-md text-muted-foreground hover:text-brand transition-opacity cursor-pointer"
        >
          {conv.isPinned ? <PinOff className="size-3.5" /> : <Pin className="size-3.5" />}
        </button>
        <button
          type="button"
          aria-label="Delete conversation"
          title="Delete"
          onClick={(e) => {
            e.stopPropagation();
            setDeleteTarget(conv);
          }}
          className="opacity-50 group-hover:opacity-100 p-1 rounded-md text-muted-foreground hover:text-rose-500 transition-opacity cursor-pointer"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    );
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
    setOptimisticMessages([]);
    setPromptInput("");
    router.push(aiBasePath, { scroll: false });
    inputRef.current?.focus();
  };

  const handleSelectConversation = (id: string) => {
    setOptimisticMessages([]);
    setActiveConversationId(id);
    router.push(`${aiBasePath}/${id}`, { scroll: false });
  };

  const showWelcome = !activeConversationId && messages.length === 0 && !isSending;

  return (
    <div className="-m-4 flex h-[calc(100%+2rem)] w-[calc(100%+2rem)] overflow-hidden lg:-m-6 lg:h-[calc(100%+3rem)] lg:w-[calc(100%+3rem)]">
      <aside
        aria-label="Inkwelly AI navigation"
        className={`shrink-0 overflow-hidden bg-sidebar transition-[width] duration-300 ease-out ${
          open ? "w-[280px] border-r border-sidebar-border" : "w-0"
        }`}
      >
        <div className="flex h-full flex-col" style={{ width: SIDEBAR_W }}>
          <div className="flex items-center gap-2.5 px-4 py-4">
            <InkwellyMark className="size-6 shrink-0 text-foreground" />
            <span className="text-sm font-semibold tracking-tight text-foreground">
              Inkwelly <span className="text-muted-foreground">AI</span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Hide sidebar"
              className="ml-auto grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground cursor-pointer"
            >
              <PanelLeftClose className="size-5" />
            </button>
          </div>

          <div className="space-y-1 px-3">
            <button
              type="button"
              onClick={handleNewChat}
              className="flex w-full items-center gap-2.5 rounded-xl bg-sidebar-accent px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:brightness-105 cursor-pointer"
            >
              <Plus className="size-4 shrink-0" />
              New chat
            </button>
            <button
              type="button"
              onClick={() => setConnectOpen(true)}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground cursor-pointer"
            >
              <Plug className="size-4 shrink-0" />
              AI Connect (MCP)
            </button>
          </div>

          <div className="mt-5 flex-1 overflow-y-auto px-3 space-y-3">
            {conversations.length === 0 ? (
              <p className="px-2 text-xs text-muted-foreground">
                Your conversations will show up here.
              </p>
            ) : (
              <>
                {pinnedConversations.length > 0 && (
                  <div className="space-y-1">
                    <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                      Pinned
                    </p>
                    {pinnedConversations.map(renderConversationRow)}
                  </div>
                )}
                {recentConversations.length > 0 && (
                  <div className="space-y-1">
                    <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                      Recent
                    </p>
                    {recentConversations.map(renderConversationRow)}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="border-t border-sidebar-border px-4 py-3 text-xs text-muted-foreground space-y-2">
            {aiStatus && aiStatus.providers.length > 0 ? (
              <>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-foreground">
                    {aiStatus.tokensUsed.toLocaleString()} /{" "}
                    {aiStatus.monthlyTokenLimit > 0
                      ? aiStatus.monthlyTokenLimit.toLocaleString()
                      : "∞"}{" "}
                    tokens
                  </span>
                  <span>{aiStatus.month}</span>
                </div>
                {aiStatus.monthlyTokenLimit > 0 && (
                  <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        aiStatus.tokensUsed >= aiStatus.monthlyTokenLimit
                          ? "bg-rose-500"
                          : "bg-brand"
                      }`}
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round((aiStatus.tokensUsed / aiStatus.monthlyTokenLimit) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link2 className="size-4 shrink-0" />
                <span>No API key configured</span>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="relative min-w-0 flex-1 flex flex-col bg-background dark:bg-card">
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Show sidebar"
            className="absolute left-4 top-4 z-20 grid size-10 place-items-center rounded-full border border-sidebar-border bg-sidebar/80 text-sidebar-foreground shadow-sm backdrop-blur transition-colors hover:bg-sidebar-accent cursor-pointer"
          >
            <PanelLeft className="size-5" />
          </button>
        )}

        <div className="flex items-center justify-between border-b border-border/60 px-6 py-3 pl-16 lg:pl-6 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <AiOrb size="md" state={orbState} colorToken="--brand" />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-foreground truncate">
                {activeConversationId
                  ? threadData?.conversation?.title || "Conversation"
                  : "New chat"}
              </h2>
              <p className="text-[11px] text-muted-foreground truncate">
                {AI_ORB_LABELS[orbState]}
              </p>
            </div>
          </div>

          {aiStatus && aiStatus.providers.length > 0 && (
            <Select value={selectedProvider} onValueChange={setSelectedProvider}>
              <SelectTrigger size="sm" className="h-8 rounded-full px-3 text-xs">
                <SelectValue placeholder="Model" />
              </SelectTrigger>
              <SelectContent align="end" className="rounded-2xl p-1">
                <SelectItem value="auto" className="rounded-xl text-xs">
                  Auto ({aiStatus.providers[0]?.label})
                </SelectItem>
                {aiStatus.providers.map((p) => (
                  <SelectItem key={p.provider} value={p.provider} className="rounded-xl text-xs">
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          {showWelcome ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-4">
              <div className="mb-4">
                <AiOrb size="lg" state={orbState} colorToken="--brand" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                How can I help today?
              </h2>
              <p className="mt-1.5 max-w-md text-xs text-muted-foreground">
                {AI_ORB_LABELS[orbState]} — ask anything about your school, or connect an assistant under AI Connect (MCP).
              </p>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-5">
              {loadingThread && messages.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-xs text-muted-foreground gap-2">
                  <AiOrb size="sm" state="thinking" colorToken="--brand" decorative />
                  <span>Loading conversation...</span>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "bg-brand text-brand-foreground"
                          : "bg-card dark:bg-muted text-foreground border border-border/60 shadow-2xs"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))
              )}

              {isSending && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-3 rounded-2xl border border-border/60 bg-card dark:bg-muted px-4 py-2.5 text-xs text-muted-foreground shadow-2xs">
                    <AiOrb size="md" state="thinking" colorToken="--brand" decorative />
                    <span className="font-medium text-foreground/80">
                      {AI_ORB_LABELS["thinking"]}...
                    </span>
                  </div>
                </div>
              )}
              <div ref={threadEndRef} />
            </div>
          )}
        </div>

        {/* Always-present bottom pill composer */}
        <form onSubmit={handleSend} className="px-4 pb-6 pt-2 sm:px-8">
          <div className="mx-auto flex h-[56px] max-w-[560px] items-center gap-3 rounded-full border border-border bg-card dark:bg-muted/80 pl-5 pr-2.5 shadow-sm">
            <Sparkles className="size-4 text-brand shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Ask anything, or ask me to do something…"
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              type="submit"
              disabled={!promptInput.trim() || isSending}
              aria-label="Send"
              className="inline-flex size-9 items-center justify-center rounded-full bg-brand/15 text-brand transition-colors enabled:hover:bg-brand enabled:hover:text-white disabled:opacity-50 cursor-pointer"
            >
              {isSending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <ArrowUp className="size-4" />
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Delete Conversation Confirmation Dialog */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(v) => !v && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Delete conversation?</DialogTitle>
            <DialogDescription>
              &ldquo;{deleteTarget?.title}&rdquo; and all its messages will be permanently deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="rounded-xl"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AiConnectModal
        open={connectOpen}
        onClose={() => setConnectOpen(false)}
        onConnect={() => {
          setConnectOpen(false);
          router.push(connectHref);
        }}
      />
    </div>
  );
}
