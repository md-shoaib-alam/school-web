"use client";


import { apiFetch } from "@/lib/api";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell, User, Tag, Clock } from "lucide-react";

interface Notice {
  id: string;
  title: string;
  content: string;
  targetRole: string;
  priority: string;
  authorName: string;
  createdAt: string;
}

const ROLE_FILTER = ["all", "teacher"];

const priorityConfig: Record<string, { bg: string; label: string }> = {
  urgent: {
    bg: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
    label: "Urgent",
  },
  high: {
    bg: "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    label: "High",
  },
  normal: {
    bg: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800",
    label: "Normal",
  },
  low: {
    bg: "bg-muted text-muted-foreground ",
    label: "Low",
  },
};

export function TeacherNotices() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/notices")
      .then((res) => res.json())
      .then((data: Notice[]) => {
        const filtered = Array.isArray(data)
          ? data.filter((n) => ROLE_FILTER.includes(n.targetRole))
          : [];
        setNotices(filtered);
      })
      .catch(() => setNotices([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-7 w-44" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const urgentCount = notices.filter((n) => n.priority === "urgent").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs min-w-0">
            <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
              <Bell className="size-3.5" />
            </span>
            <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap truncate">
              School Notices
            </h1>
          </div>
          <span className="hidden sm:inline-flex items-center h-9 px-3.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-slate-600 dark:text-zinc-300 shadow-2xs tabular-nums">
            {notices.length} {notices.length === 1 ? "notice" : "notices"}
            {urgentCount > 0 ? ` · ${urgentCount} urgent` : ""}
          </span>
        </div>
        {urgentCount > 0 && (
          <Badge className="h-8 px-3 rounded-full bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 gap-1.5 text-xs font-semibold shrink-0">
            <Bell className="size-3.5" />
            {urgentCount} Urgent
          </Badge>
        )}
      </div>

      {/* Urgent Banner */}
      {urgentCount > 0 && (
        <Card className="rounded-2xl border-red-200 dark:border-red-800/80 bg-red-50/50 dark:bg-red-950/20 shadow-2xs">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-2.5">
              <Bell className="size-4 text-red-600 dark:text-red-400" />
              <span className="text-sm font-bold text-red-700 dark:text-red-400">
                Urgent Notices
              </span>
            </div>
            <div className="space-y-2">
              {notices
                .filter((n) => n.priority === "urgent")
                .slice(0, 3)
                .map((n) => (
                  <div
                    key={n.id}
                    className="flex items-center justify-between gap-3 bg-white dark:bg-zinc-900 border border-red-100 dark:border-red-900/40 p-3 rounded-xl"
                  >
                    <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                      {n.title}
                    </p>
                    <span className="text-[11px] text-muted-foreground shrink-0 tabular-nums" suppressHydrationWarning>
                      {new Date(n.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notice Cards */}
      {notices.length === 0 ? (
        <Card className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
          <CardContent className="py-16 text-center">
            <div className="size-12 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center mx-auto mb-3">
              <Bell className="size-6" />
            </div>
            <p className="text-sm font-bold text-foreground">
              No notices
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Your school hasn&apos;t posted any notices yet
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
          {notices.map((notice) => {
            const config =
              priorityConfig[notice.priority] || priorityConfig.normal;
            return (
              <Card
                key={notice.id}
                className={`rounded-2xl border bg-white dark:bg-zinc-900 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between ${
                  notice.priority === "urgent"
                    ? "border-red-200 dark:border-red-800/80"
                    : "border-slate-200/90 dark:border-zinc-800 hover:border-[#0D9488]/30"
                }`}
              >
                <CardHeader className="p-4 sm:p-5 pb-2">
                  <div className="flex items-start justify-between gap-2.5">
                    <CardTitle className="text-sm sm:text-base font-bold text-foreground leading-snug">
                      {notice.title}
                    </CardTitle>
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-semibold rounded-full px-2.5 py-0.5 shrink-0 ${config.bg}`}
                    >
                      {config.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-4 sm:p-5 pt-0">
                  <p className="text-xs sm:text-[13px] text-muted-foreground line-clamp-3 mb-3.5 leading-relaxed">
                    {notice.content}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground border-t border-slate-100 dark:border-zinc-800 pt-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex items-center gap-1 truncate">
                        <User className="size-3 shrink-0 text-[#0D9488] dark:text-[#2DD4BF]" />
                        <span className="truncate">{notice.authorName}</span>
                      </span>
                      <span className="flex items-center gap-1 shrink-0 capitalize">
                        <Tag className="size-3 text-[#0D9488] dark:text-[#2DD4BF]" />
                        {notice.targetRole === "all"
                          ? "Everyone"
                          : notice.targetRole}
                      </span>
                    </div>
                    <span className="flex items-center gap-1 shrink-0 tabular-nums" suppressHydrationWarning>
                      <Clock className="size-3" />
                      {new Date(notice.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
