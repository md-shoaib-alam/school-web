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
      className="h-full rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs hover:border-slate-300/90 dark:hover:border-zinc-700 hover:shadow-md transition-all cursor-pointer"
      onClick={() => onView(teacher)}
    >
      <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Avatar className="size-10 shrink-0">
            <AvatarFallback className="rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-xs font-bold text-[#0D9488] dark:text-teal-300 border-0">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-foreground truncate">
              {teacher.name}
            </h3>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
              <Mail className="size-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{teacher.email}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
            {canEdit && (
              <button
                type="button"
                aria-label={`Edit ${teacher.name}`}
                className="flex size-9 sm:size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-slate-100 hover:text-foreground dark:hover:bg-zinc-800 cursor-pointer"
                onClick={() => onEdit(teacher)}
              >
                <Pencil className="size-4" aria-hidden="true" />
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
                      aria-label={`Delete ${teacher.name}`}
                      className="flex size-9 sm:size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 cursor-pointer"
                      onClick={() => setDeletingId(teacher.id)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Teacher</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete <strong>{teacher.name}</strong>? This action
                        cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel onClick={() => setDeletingId(null)}>
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-red-600 hover:bg-red-700 text-white"
                        onClick={() => onDelete(teacher.id)}
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
          </div>
        </div>

        {/* Phone */}
        {teacher.phone && (
          <div className="flex items-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
              <Phone className="size-3 shrink-0" aria-hidden="true" />
              <span>{teacher.phone}</span>
            </span>
          </div>
        )}

        {/* Experience & Qualification */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 border-t border-border pt-3">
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
