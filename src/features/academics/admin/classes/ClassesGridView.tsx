"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Users, Pencil, Trash2 } from "lucide-react";
import { LazyMotion, domMax, m, AnimatePresence } from "framer-motion";
import { HighlightText } from "@/components/shared/highlight-text";
import type { ClassInfo } from "@/types";

/** "Teacher 16" -> "T16", "Anita Rao" -> "AR", null -> "–" */
function teacherInitials(name?: string | null) {
  if (!name) return "–";
  const num = name.match(/\d+/)?.[0];
  if (num) return `T${num}`;
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const premiumLayoutTransition = {
  type: "spring",
  stiffness: 280,
  damping: 28,
  mass: 0.7
} as const;

interface ClassesGridViewProps {
  classes: ClassInfo[];
  /** First paint only: items arrive with a staggered fade instead of the view-switch travel. */
  enter?: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onViewStudents: (cls: ClassInfo) => void;
  onEdit: (cls: ClassInfo) => void;
  onDelete: (cls: ClassInfo) => void;
  getProgressColor: (percentage: number) => string;
  highlight?: string;
}

export function ClassesGridView({
  classes,
  enter,
  canEdit,
  canDelete,
  onViewStudents,
  onEdit,
  onDelete,
  getProgressColor,
  highlight,
}: ClassesGridViewProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-3.5 sm:gap-4">
      <LazyMotion features={domMax}>
        <AnimatePresence mode="popLayout">
          {classes.map((cls, index) => {
            const percentage = cls.capacity > 0 ? Math.round((cls.studentCount / cls.capacity) * 100) : 0;

            return (
              <m.div
                key={cls.id}
                id={`class-item-${cls.id}`}
                layoutId={`class-${cls.id}`}
                className="h-full"
                initial={enter ? { y: 6 } : undefined}
                animate={{ y: 0 }}
                transition={enter ? { ...premiumLayoutTransition, delay: Math.min(index, 10) * 0.03 } : premiumLayoutTransition}
              >
                <Card className="h-full rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs py-0 gap-0">
                  <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
                    {/* Class name + section pill */}
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-base font-semibold tracking-tight leading-none text-foreground truncate">
                        <HighlightText text={cls.name} query={highlight} />
                      </h3>
                      <span className="shrink-0 rounded-full border border-slate-200/80 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/80 px-2.5 py-0.5 text-[11px] font-semibold leading-5 text-muted-foreground">
                        {cls.section.toLowerCase().startsWith("section") ? cls.section : `Section ${cls.section}`}
                      </span>
                    </div>

                    {/* Class teacher */}
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-8 flex-none items-center justify-center rounded-full bg-brand/10 dark:bg-brand/20 text-[11px] font-bold text-brand dark:text-blue-300">
                        {teacherInitials(cls.classTeacher)}
                      </span>
                      <div className="min-w-0 leading-tight">
                        <p className={`text-sm truncate ${cls.classTeacher ? "font-semibold text-foreground" : "font-medium text-muted-foreground"}`}>
                          {cls.classTeacher ? <HighlightText text={cls.classTeacher} query={highlight} /> : "Unassigned"}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">Class teacher</p>
                      </div>
                    </div>

                    {/* Occupancy */}
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between text-xs font-medium text-muted-foreground">
                        <span>
                          <b className="font-semibold text-foreground tabular-nums">{cls.studentCount}/{cls.capacity}</b> Students
                        </span>
                        <b className={`font-semibold tabular-nums ${percentage >= 90 ? "text-red-500" : "text-brand dark:text-blue-400"}`}>{percentage}%</b>
                      </div>
                      <Progress
                        value={percentage}
                        aria-label={`${cls.name} Section ${cls.section} occupancy`}
                        className={`h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 ${getProgressColor(percentage)}`}
                      />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <Button
                        variant="outline"
                        className="h-9 flex-1 gap-1.5 whitespace-nowrap rounded-full border-brand/30 bg-brand/10 text-xs sm:text-[13px] font-semibold text-brand hover:bg-brand/15 dark:border-brand/40 dark:bg-brand/15 dark:text-blue-300 dark:hover:bg-brand/25 shadow-2xs cursor-pointer"
                        onClick={() => onViewStudents(cls)}
                      >
                        <Users className="size-3.5" aria-hidden />
                        View Students
                      </Button>
                      {(canEdit || canDelete) && (
                        <div className="flex items-center gap-1 shrink-0">
                          {canEdit && (
                            <button
                              type="button"
                              aria-label={`Edit ${cls.name} Section ${cls.section}`}
                              className="flex size-9 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-brand/10 hover:text-brand dark:hover:bg-brand/20 dark:hover:text-blue-300 cursor-pointer"
                              onClick={() => onEdit(cls)}
                            >
                              <Pencil className="size-4" aria-hidden />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              aria-label={`Delete ${cls.name} Section ${cls.section}`}
                              className="flex size-9 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 cursor-pointer"
                              onClick={() => onDelete(cls)}
                            >
                              <Trash2 className="size-4" aria-hidden />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </m.div>
            );
          })}
        </AnimatePresence>
      </LazyMotion>
    </div>
  );
}
