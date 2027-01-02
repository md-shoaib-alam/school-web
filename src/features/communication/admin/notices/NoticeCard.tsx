"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Calendar, Pencil, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { NoticeInfo } from "@/types";

const priorityConfig: Record<string, { pill: string; dot: string; label: string }> = {
  normal: {
    pill: "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300",
    dot: "bg-slate-400",
    label: "Normal",
  },
  important: {
    pill: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/60",
    dot: "bg-amber-500",
    label: "Important",
  },
  urgent: {
    pill: "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-800/60",
    dot: "bg-rose-500",
    label: "Urgent",
  },
};

interface NoticeCardProps {
  notice: NoticeInfo;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (n: NoticeInfo) => void;
  onDelete: (id: string) => void;
  formatNoticeDate: (d: string) => string;
  deleting: boolean;
}

export function NoticeCard({
  notice,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  formatNoticeDate,
  deleting,
}: NoticeCardProps) {
  const priority = priorityConfig[notice.priority] || priorityConfig.normal;

  return (
    <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs hover:shadow-md transition-all overflow-hidden flex flex-col">
      <CardContent className="p-4 sm:p-5 flex-1 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${priority.pill}`}>
              <span className={`size-1.5 rounded-full ${priority.dot}`} />
              {priority.label}
            </span>
            <span className="inline-flex items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 px-2.5 py-0.5 text-[10.5px] font-semibold capitalize">
              {notice.targetRole === "all" ? "Everyone" : notice.targetRole}
            </span>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            {canEdit && (
              <Button
                variant="ghost"
                size="icon"
                className="size-7.5 rounded-full text-muted-foreground hover:text-brand hover:bg-brand/10 dark:hover:bg-brand/20 cursor-pointer"
                onClick={() => onEdit(notice)}
                title="Edit"
              >
                <Pencil className="size-3.5" />
              </Button>
            )}
            {canDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7.5 rounded-full text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-3xl bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Notice</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete &quot;{notice.title}&quot;? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 text-foreground cursor-pointer">Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => onDelete(notice.id)}
                      disabled={deleting}
                      className="rounded-full bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                    >
                      {deleting ? "Deleting…" : "Delete"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>

        <div className="space-y-1.5 flex-1">
          <h3 className="font-bold text-sm sm:text-[15px] text-foreground leading-snug">
            {notice.title}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-3">
            {notice.content}
          </p>
        </div>
      </CardContent>

      <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-2.5 border-t border-slate-100 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-zinc-800/20 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 truncate">
          <User className="size-3 text-brand shrink-0" />
          <span className="truncate font-medium">{notice.authorName}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 shrink-0 tabular-nums" suppressHydrationWarning>
          <Calendar className="size-3 text-brand shrink-0" />
          {formatNoticeDate(notice.createdAt)}
        </span>
      </div>
    </Card>
  );
}
