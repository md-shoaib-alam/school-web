"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTrigger,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { HighlightText } from "@/components/shared/highlight-text";
import { Mail, Pencil, Phone, Trash2 } from "lucide-react";
import { TeacherInfo } from "./types";

interface TeacherCardProps {
  teacher: TeacherInfo;
  canEdit: boolean;
  canDelete: boolean;
  deletingId: string | null;
  setDeletingId: (id: string | null) => void;
  onEdit: (teacher: TeacherInfo) => void;
  onDelete: (id: string) => void;
  onView: (teacher: TeacherInfo) => void;
  highlight?: string;
}

export function TeacherCard({
  teacher,
  canEdit,
  canDelete,
  deletingId,
  setDeletingId,
  onEdit,
  onDelete,
  onView,
  highlight,
}: TeacherCardProps) {
  const initials = teacher.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  // Deduplicate subjects and classes to prevent repeated items
  const subjects = Array.from(new Set(teacher.subjects ?? []));
  const classes = Array.from(new Set(teacher.classes ?? []));

  return (
    <Card
      className="h-full rounded-2xl py-0 gap-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs hover:border-slate-300/90 dark:hover:border-zinc-700 hover:shadow-md transition-all cursor-pointer"
      onClick={() => onView(teacher)}
    >
      <CardContent className="flex flex-col gap-3.5 p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Avatar className="size-10 shrink-0 border border-[#0D9488]/15">
            <AvatarFallback className="rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-xs font-bold text-[#0D9488] dark:text-[#2DD4BF] border-0">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-foreground truncate">
              <HighlightText text={teacher.name} query={highlight} />
            </h3>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
            {canEdit && (
              <button
                type="button"
                aria-label={`Edit ${teacher.name}`}
                className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-[#E6F4F1] hover:text-[#0D9488] dark:hover:bg-[#0D9488]/15 cursor-pointer"
                onClick={() => onEdit(teacher)}
              >
                <Pencil className="size-3.5" aria-hidden="true" />
              </button>
            )}
              {canDelete && (
                <AlertDialog
                  open={deletingId === teacher.id}
                  onOpenChange={(open) => {
                    if (!open) setDeletingId(null);
                  }}
                >
                  <AlertDialogTrigger asChild>
                    <button
                      type="button"
                      aria-label={`Move ${teacher.name} to Trash`}
                      className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 cursor-pointer"
                      onClick={() => setDeletingId(teacher.id)}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-3xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Move Teacher to Trash</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will move <strong>{teacher.name}</strong> to Trash. They can be restored within 30 days before permanent deletion.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-full" onClick={() => setDeletingId(null)}>
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        className="rounded-full bg-red-600 hover:bg-red-700 text-white"
                        onClick={() => onDelete(teacher.id)}
                      >
                        Move to Trash
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
          </div>
        </div>

        {/* Phone & Email */}
        {(teacher.phone || teacher.email) && (
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {teacher.phone && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-zinc-300">
                <Phone className="size-3 shrink-0 text-[#0D9488]" aria-hidden="true" />
                <span>{teacher.phone}</span>
              </span>
            )}
            {teacher.email && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-zinc-300 max-w-full min-w-0">
                <Mail className="size-3 shrink-0 text-[#0D9488]" aria-hidden="true" />
                <span className="truncate"><HighlightText text={teacher.email} query={highlight} /></span>
              </span>
            )}
          </div>
        )}

        {/* Experience & Qualification */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 border-t border-slate-100 dark:border-zinc-800/80 pt-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground mb-1">Experience</p>
            <p className="text-sm font-semibold text-foreground break-words">
              {teacher.experience ? teacher.experience.replace(/^1\s+years$/i, "1 year") : "—"}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground mb-1">Qualification</p>
            <p className="text-sm font-semibold text-foreground break-words">{teacher.qualification || "—"}</p>
          </div>
        </div>

        {/* Subjects & Classes */}
        <div className="space-y-3">
          {subjects.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground mb-1.5">Subjects</p>
              <div className="flex flex-wrap gap-1.5">
                {subjects.slice(0, 3).map((subject, idx) => (
                  <span
                    key={`${subject}-${idx}`}
                    className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground"
                  >
                    {subject}
                  </span>
                ))}
                {subjects.length > 3 && (
                  <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground">
                    +{subjects.length - 3} more
                  </span>
                )}
              </div>
            </div>
          )}

          {classes.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground mb-1.5">Classes</p>
              <div className="flex flex-wrap gap-1.5">
                {classes.slice(0, 3).map((cls) => (
                  <span
                    key={cls}
                    className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground"
                  >
                    {cls}
                  </span>
                ))}
                {classes.length > 3 && (
                  <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground">
                    +{classes.length - 3} more
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
