"use client";

import { toast } from "sonner";
import { downloadReport } from "@/lib/excel-export";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, CalendarX2, Check, CreditCard, Megaphone, Trash2, UserX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { withDeadline } from "@/lib/with-deadline";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";
import { cn } from "@/lib/utils";

interface NotificationItem {
  id: string;
  title: string;
  content: string;
  createdAt: string | Date;
  type: string;
  isRead: boolean;
}

// The FCM foreground handler fires this so the badge updates instantly;
// the poll below is only the fallback for pushes the tab missed.
export const NOTIFICATIONS_REFRESH_EVENT = "app:notifications-refresh";

const FAST_POLL_MS = 60_000;
const SLOW_POLL_MS = 5 * 60_000;

function timeAgo(value: string | Date): string {
  const then = new Date(value).getTime();
  if (Number.isNaN(then)) return "";
  const minutes = Math.floor((Date.now() - then) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function typeTint(type: string, title = ""): { icon: React.ReactNode; cls: string } {
  const lowerType = type.toLowerCase();
  const lowerTitle = title.toLowerCase();
  if (lowerType.includes("absence") || lowerType.includes("attendance")) {
    return {
      icon: <UserX className="size-[18px]" />,
      cls: "bg-destructive/10 text-destructive border border-destructive/20 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/25",
    };
  }
  if (lowerType.includes("fee") || lowerType.includes("subscription") || lowerType.includes("payment")) {
    return {
      icon: <CreditCard className="size-[18px]" />,
      cls: "bg-amber-500/10 text-amber-600 border border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25",
    };
  }
  if (lowerType.includes("leave") || lowerTitle.includes("leave")) {
    return {
      icon: <CalendarX2 className="size-[18px]" />,
      cls: "bg-brand/10 text-brand border border-brand/15 dark:bg-brand/20 dark:text-blue-300 dark:border-blue-400/25",
    };
  }
  if (lowerType.includes("notice") || lowerTitle.includes("notice")) {
    return {
      icon: <Megaphone className="size-[18px]" />,
      cls: "bg-brand/10 text-brand border border-brand/15 dark:bg-brand/20 dark:text-blue-300 dark:border-blue-400/25",
    };
  }
  return {
    icon: <Bell className="size-[18px]" />,
    cls: "bg-brand/10 text-brand border border-brand/15 dark:bg-brand/20 dark:text-blue-300 dark:border-blue-400/25",
  };
}

async function notificationRequest(path: string, method = "GET") {
  return withDeadline(10_000, async signal => {
    const response = await apiFetch(`/api/notifications${path}`, { method, signal });
    if (!response.ok) throw new Error("Notification request failed");
    return response.json();
  });
}

export function NotificationBell() {
  const currentUser = useAppStore((s) => s.currentUser);
  return currentUser?.id ? <UserBell key={currentUser.id} currentUserId={currentUser.id} /> : null;
}

function UserBell({ currentUserId }: { currentUserId: string }) {

  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState(false);
  const [loadingList, setLoadingList] = useState(false);

  const openRef = useRef(false);
  const unreadRef = useRef<number | null>(null);
  const [saving, setSaving] = useState(false);
  const writing = useRef(false);
  const [stale, setStale] = useState(false);
  const countVersion = useRef(0);
  const listVersion = useRef(0);

  const showCount = useCallback((count: number) => {
    unreadRef.current = count;
    setUnread(count);
  }, []);

  const loadList = useCallback(async () => {
    const version = ++listVersion.current;
    const countAtStart = countVersion.current;
    setLoadingList(true);
    try {
      const list = await notificationRequest("");
      if (version !== listVersion.current || !Array.isArray(list)) return;
      setItems(list);
      // A page of 50 may omit older unread items. Never replace the total
      // with a partial list, or overwrite a newer count response.
      if (countAtStart === countVersion.current && list.length < 50 && list.every(n => typeof n?.isRead === "boolean")) {
        showCount(list.filter(n => !n.isRead).length);
      }
    } catch {
      // Keep the last confirmed list and count.
    } finally {
      if (version === listVersion.current) setLoadingList(false);
    }
  }, [showCount]);

  const refreshCount = useCallback(async () => {
    if (writing.current) return;
    const version = ++countVersion.current;
    try {
      const data = await notificationRequest("/count");
      if (version !== countVersion.current) return;
      if (!Number.isSafeInteger(data?.unread) || data.unread < 0) throw new Error("Invalid unread count");
      countVersion.current++;
      showCount(data.unread);
      setStale(false);
    } catch {
      if (version !== countVersion.current) return;
      setStale(true);
      if (unreadRef.current === null && !openRef.current) void loadList();
    }
  }, [showCount, loadList]);

  // Badge: fetch on login, on tab re-focus, on push, then adaptive poll while
  // the tab is visible only — 60s with unreads, 5min when at zero, zero
  // requests for backgrounded tabs.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let generation = 0;
    let pushQueued = false;

    function schedule(delay: number, updateList = false) {
      clearTimeout(timer);
      pushQueued = false;
      const current = ++generation;
      if (document.visibilityState !== "visible") return;
      pushQueued = updateList;
      timer = setTimeout(async () => {
        if (current !== generation || document.visibilityState !== "visible") return;
        pushQueued = false;
        const count = refreshCount();
        if (openRef.current && updateList) void loadList();
        await count;
        if (current === generation) schedule(unreadRef.current ? FAST_POLL_MS : SLOW_POLL_MS);
      }, delay);
    }

    // Merge push bursts. Hidden tabs refresh once on return.
    const onVisibility = () => schedule(0, true);
    const onRefreshEvent = () => {
      // Keep the first deadline even when pushes arrive continuously.
      if (!pushQueued) schedule(150, true);
    };
    schedule(0);
    window.addEventListener("online", onVisibility);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener(NOTIFICATIONS_REFRESH_EVENT, onRefreshEvent);
    return () => {
      generation++;
      countVersion.current++;
      listVersion.current++;
      window.removeEventListener("online", onVisibility);
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener(NOTIFICATIONS_REFRESH_EVENT, onRefreshEvent);
    };
  }, [currentUserId, refreshCount, loadList]);

  useEffect(() => {
    if (!stale) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible" && navigator.onLine) void refreshCount();
    }, 15_000);
    return () => clearInterval(timer);
  }, [stale, refreshCount]);

  const onOpenChange = (next: boolean) => {
    openRef.current = next;
    setOpen(next);
    if (next) void loadList();
  };

  // Apply each change only after the server confirms it. A timed-out
  // write may have committed, so reconcile reads without replaying writes.
  const save = async (path: string, method: "PATCH" | "DELETE", apply: () => void) => {
    if (writing.current) return;
    writing.current = true;
    countVersion.current++;
    listVersion.current++;
    setLoadingList(false);
    setSaving(true);
    try {
      const result = await notificationRequest(path, method);
      if (result?.success !== true) throw new Error("Unconfirmed update");
      countVersion.current++;
      listVersion.current++;
      setLoadingList(false);
      apply();
    } catch {
      toast.error("Couldn’t confirm the notification update. Please try again.");
      if (openRef.current) void loadList();
    } finally {
      writing.current = false;
      setSaving(false);
      void refreshCount();
    }
  };

  const markAsRead = (item: NotificationItem) => {
    if (item.isRead) return;
    return save(`/${encodeURIComponent(item.id)}/read`, "PATCH", () => {
      setItems(prev => prev.map(n => n.id === item.id ? { ...n, isRead: true } : n));
      showCount(Math.max(0, (unreadRef.current ?? 0) - 1));
    });
  };

  const openItem = async (item: NotificationItem) => {
    if (item.type === "export" && item.id.startsWith("xlsx_")) {
      try {
        if (!(await downloadReport(item.id.slice(5)))) {
          toast.info("The export is finishing. Try again shortly.");
          return;
        }
      } catch {
        toast.error("Export unavailable. Please request a new file.");
        return;
      }
    }
    await markAsRead(item);
  };

  const dismiss = (item: NotificationItem) => {
    const hide = () => setHiddenIds(prev => new Set(prev).add(item.id));
    const transient = item.id.startsWith("transient_");
    if (!transient && item.isRead) return hide();
    const id = encodeURIComponent(item.id);
    return save(transient ? `/transient/${id}` : `/${id}/read`, transient ? "DELETE" : "PATCH", () => {
      hide();
      setItems(prev => prev.filter(n => n.id !== item.id));
      if (!item.isRead) showCount(Math.max(0, (unreadRef.current ?? 0) - 1));
    });
  };

  const markAllRead = () => save("/read-all", "PATCH", () => {
    setItems(prev => prev.map(n => ({ ...n, isRead: true })));
    showCount(0);
  });

  const clearAll = () => save("", "DELETE", () => {
    // The server clears personal notifications but retains platform notices.
    const notices = items.filter(n => n.id.startsWith("pn_"));
    setItems(notices);
    showCount(notices.filter(n => !n.isRead).length);
    if (items.length >= 50) void loadList();
  });

  const visibleItems = items.filter((n) => !hiddenIds.has(n.id));

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label={`Notifications${unread > 0 ? ` (${unread} unread)` : ""}`}
          title={stale ? "Unread count may be out of date. Retrying…" : undefined}
          aria-expanded={open}
          className={cn(
            "relative size-8.5 sm:size-9 shrink-0 rounded-full border bg-card/80 text-foreground hover:bg-muted shadow-2xs cursor-pointer p-0 focus-visible:ring-0 focus-visible:border-brand",
            open && "border-brand bg-brand/5 text-brand"
          )}
        >
          <Bell className="size-4" strokeWidth={1.9} />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full border border-background bg-brand px-0.5 text-[10px] font-semibold leading-none text-brand-foreground">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={12}
        sideOffset={10}
        className={cn(
          "w-[calc(100vw-1.5rem)] sm:w-[400px] overflow-hidden rounded-2xl border border-border p-0 gap-0 bg-popover",
          "shadow-[0_24px_48px_-16px_rgba(0,0,0,0.28)] dark:shadow-[0_24px_48px_-16px_rgba(0,0,0,0.65)]"
        )}
      >
        <div className="flex items-center justify-between border-b border-border/80 px-4 py-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-foreground">Notifications</h2>
            {unread > 0 && (
              <span className="rounded-full bg-brand/10 dark:bg-brand/20 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-brand dark:text-blue-300 tabular-nums">
                {unread}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7.5 gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
              onClick={markAllRead}
              disabled={saving || items.length === 0}
              title="Mark all as read"
            >
              <Check className="size-3.5" /> Read all
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7.5 gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
              onClick={clearAll}
              disabled={saving || items.length === 0}
              title="Clear all notifications"
            >
              <Trash2 className="size-3.5" /> Clear
            </Button>
          </div>
        </div>

        {stale && (
          <p role="status" className="px-4 py-2 text-xs text-muted-foreground">
            Unread count may be out of date. Retrying…
          </p>
        )}
        <div className="max-h-[420px] overflow-y-auto [scrollbar-width:thin] [scrollbar-color:var(--border)_transparent]">
          {loadingList && visibleItems.length === 0 && (
            <div className="px-4 py-10 text-center text-xs text-muted-foreground">Loading…</div>
          )}
          {!loadingList && visibleItems.length === 0 && (
            <div className="px-5 py-10 text-center">
              <span className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5">
                <Check className="size-5" strokeWidth={2} />
              </span>
              <p className="text-sm font-semibold text-foreground">All caught up</p>
              <p className="mt-1 text-xs text-muted-foreground">You have no new notifications right now.</p>
            </div>
          )}
          {visibleItems.map((item) => {
            const tint = typeTint(item.type, item.title);
            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                aria-disabled={saving}
                onClick={() => !saving && void openItem(item)}
                onKeyDown={(e) => {
                  if (!saving && e.currentTarget === e.target && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    void openItem(item);
                  }
                }}
                className={cn(
                  "group relative flex items-start gap-3 border-b border-border/60 px-4 py-3.5 transition-colors last:border-b-0 cursor-pointer hover:bg-muted/60 outline-none focus-visible:bg-muted/70",
                  !item.isRead ? "bg-brand/5 hover:bg-brand/10" : "opacity-85 hover:opacity-100"
                )}
              >
                <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", tint.cls)}>
                  {tint.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0 pt-0.5">
                      {!item.isRead && (
                        <span className="size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                      )}
                      <div className="truncate text-[13px] font-semibold tracking-tight text-foreground">
                        {item.title}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Dismiss notification"
                      disabled={saving}
                      onClick={(e) => {
                        e.stopPropagation();
                        dismiss(item);
                      }}
                      className="size-6 shrink-0 -mr-1 -mt-0.5 rounded-full inline-flex items-center justify-center text-muted-foreground/70 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand cursor-pointer"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-zinc-300">
                    {item.content}
                  </p>
                  <div className="mt-1.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                    {timeAgo(item.createdAt)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
