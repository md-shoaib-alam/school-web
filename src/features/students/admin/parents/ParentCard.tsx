"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import {
  Briefcase,
  Link2,
  Mail,
  Pencil,
  Phone,
  Trash2,
  Unlink,
} from "lucide-react";
import { HighlightText } from "@/components/shared/highlight-text";
import { ParentInfo } from "./types";

interface ParentCardProps {
  parent: ParentInfo;
  linking: boolean;
  onEdit: (parent: ParentInfo) => void;
  onDelete: (id: string) => void;
  onLinkOpen: (parent: ParentInfo) => void;
  onUnlinkChild: (parentId: string, childId: string) => void;
  onView: (parent: ParentInfo) => void;
  highlight?: string;
}

/** "Parent 11" -> "P11", "Student 107" -> "S107", "Anita Rao" -> "AR" */
function initials(name: string, prefix?: string) {
  const num = name.match(/\d+/)?.[0];
  if (num && prefix) return `${prefix}${num}`;
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function ChildRow({
  child,
  linking,
  onUnlink,
}: {
  child: ParentInfo["children"][number];
  linking: boolean;
  onUnlink: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 py-2.5 pl-3 pr-2.5">
      <span className="flex size-9 flex-none items-center justify-center rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-xs font-bold text-[#0D9488] dark:text-teal-300">
        {initials(child.name, "S")}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">{child.name}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {child.className} · Roll {child.rollNumber}
        </p>
      </div>
      <button
        type="button"
        aria-label={`Unlink ${child.name}`}
        disabled={linking}
        onClick={(e) => {
          e.stopPropagation();
          onUnlink();
        }}
        className="flex size-8 flex-none items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 disabled:opacity-50"
      >
        <Unlink className="size-4" aria-hidden />
      </button>
    </div>
  );
}

export function ParentCard({
  parent,
  linking,
  onEdit,
  onDelete,
  onLinkOpen,
  onUnlinkChild,
  onView,
  highlight,
}: ParentCardProps) {
  return (
    <Card
      className="h-full rounded-3xl border border-border bg-card shadow-sm cursor-pointer py-0 gap-0"
      onClick={() => onView(parent)}
    >
      <CardContent className="flex flex-col gap-3.5 p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-center gap-3.5">
          <Avatar className="size-[54px] shrink-0 border border-border">
            {parent.avatar && <AvatarImage src={parent.avatar} alt={parent.name} className="object-cover" />}
            <AvatarFallback className="bg-muted text-sm font-bold text-emerald-600 dark:text-emerald-400">
              {initials(parent.name, "P")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-semibold tracking-[-0.01em] text-foreground">
              <HighlightText text={parent.name} query={highlight} />
            </h3>
          </div>
          <div className="flex flex-none gap-0.5" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              aria-label={`Edit ${parent.name}`}
              onClick={() => onEdit(parent)}
              className="flex size-[34px] items-center justify-center rounded-[9px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Pencil className="size-[18px]" aria-hidden />
            </button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  aria-label={`Delete ${parent.name}`}
                  onClick={(e) => e.stopPropagation()}
                  className="flex size-[34px] items-center justify-center rounded-[9px] text-red-400 transition-colors hover:bg-red-500/10"
                >
                  <Trash2 className="size-[18px]" aria-hidden />
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                <AlertDialogHeader>
                  <AlertDialogTitle>Move Parent to Trash</AlertDialogTitle>
                  <AlertDialogDescription>
                    Move {parent.name} to Trash? Their children will remain in their classes and you can restore them anytime from Trash.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(parent.id)}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* Occupation / phone / email pills */}
        {(parent.occupation || parent.phone || parent.email) && (
          <div className="flex flex-wrap gap-1.5 min-w-0">
            {parent.occupation && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                <Briefcase className="size-3.5 shrink-0" aria-hidden />
                {parent.occupation}
              </span>
            )}
            {parent.phone && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                <Phone className="size-3.5 shrink-0" aria-hidden />
                {parent.phone}
              </span>
            )}
            {parent.email && !/@(?:student|parent)\.school\.local$/i.test(parent.email) && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground max-w-full min-w-0">
                <Mail className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{parent.email}</span>
              </span>
            )}
          </div>
        )}

        <div className="-mx-4 sm:-mx-5 h-px bg-border" />

        {/* Children header + Link Child */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
            Children <b className="font-bold text-[#0D9488] dark:text-teal-300">{parent.children.length}</b>
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onLinkOpen(parent);
            }}
            className="flex h-8 items-center gap-1.5 rounded-full border border-[#0D9488]/30 bg-[#E6F4F1]/70 dark:bg-teal-950/60 px-3 text-xs font-semibold text-[#0D9488] dark:text-teal-300 transition-colors hover:bg-[#E6F4F1]"
          >
            <Link2 className="size-[15px]" aria-hidden />
            Link Child
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-2">
          {parent.children.length === 0 ? (
            <p
              className="rounded-[14px] border-[1.5px] border-dashed border-border p-[18px] text-center text-xs text-muted-foreground"
              onClick={(e) => e.stopPropagation()}
            >
              No children linked yet
            </p>
          ) : (
            parent.children.map((child) => (
              <ChildRow
                key={child.id}
                child={child}
                linking={linking}
                onUnlink={() => onUnlinkChild(parent.id, child.id)}
              />
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
