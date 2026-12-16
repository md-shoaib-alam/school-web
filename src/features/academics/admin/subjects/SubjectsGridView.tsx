"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Pencil, Trash2 } from "lucide-react";
import { HighlightText } from "@/components/shared/highlight-text";
import { LazyMotion, domMax, m, AnimatePresence } from "framer-motion";

const premiumLayoutTransition = {
  type: "spring",
  stiffness: 280,
  damping: 28,
  mass: 0.7
} as const;

interface SubjectsGridViewProps {
  filtered: any[];
  /** First paint only: items arrive with a staggered fade instead of the view-switch travel. */
  enter?: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (s: any) => void;
  onDelete: (s: any) => void;
  highlight?: string;
}

export function SubjectsGridView({
  filtered,
  enter,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  highlight,
}: SubjectsGridViewProps) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4">
      <LazyMotion features={domMax}>
        <AnimatePresence mode="popLayout">
          {filtered.map((subject, index) => (
            <m.div
              key={subject.id}
              id={`subject-item-${subject.id}`}
              layoutId={`subject-${subject.id}`}
              initial={enter ? { y: 6 } : undefined}
              animate={{ y: 0 }}
              transition={enter ? { ...premiumLayoutTransition, delay: Math.min(index, 10) * 0.03 } : premiumLayoutTransition}
              className="group h-full"
            >
              <Card className="h-full rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xs hover:border-slate-300/90 dark:hover:border-zinc-700 hover:shadow-md transition-all">
                <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 flex items-center justify-center shrink-0">
                      <BookOpen className="size-4.5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-semibold text-foreground truncate">
                        <HighlightText text={subject.name} query={highlight} />
                      </h3>
                      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider truncate">
                        <HighlightText text={subject.code} query={highlight} />
                      </p>
                    </div>
                    {(canEdit || canDelete) && (
                      <div className="flex items-center gap-1 shrink-0">
                        {canEdit && (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit ${subject.name}`}
                            className="size-9 sm:size-8 rounded-full text-muted-foreground hover:text-[#0D9488] hover:bg-[#E6F4F1]/70 dark:hover:bg-teal-950/50 cursor-pointer"
                            onClick={() => onEdit(subject)}
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                          </Button>
                        )}
                        {canDelete && (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${subject.name}`}
                            className="size-9 sm:size-8 rounded-full text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                            onClick={() => onDelete(subject)}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-border space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground shrink-0">Class</span>
                      <Badge variant="outline" className="rounded-full border-slate-200/90 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/80 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-zinc-300">
                        <HighlightText text={subject.className} query={highlight} />
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground shrink-0">Teacher</span>
                      {subject.teacherName && subject.teacherName !== "Not Assigned" ? (
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className="size-5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 flex items-center justify-center text-[9px] font-bold shrink-0">
                            {subject.teacherName.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                          </div>
                          <span className="text-xs font-medium text-foreground truncate">
                            <HighlightText text={subject.teacherName} query={highlight} />
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-amber-600 dark:text-amber-400 font-medium italic">Unassigned</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground shrink-0">Status</span>
                      {subject.teacherName && subject.teacherName !== "Not Assigned" ? (
                        <Badge className="rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 border border-[#0D9488]/20 text-[11px] font-semibold px-2.5 py-0.5 shadow-none">
                          Active
                        </Badge>
                      ) : (
                        <Badge className="rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 text-[11px] font-semibold px-2.5 py-0.5 shadow-none">
                          Unassigned
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </m.div>
          ))}
        </AnimatePresence>
      </LazyMotion>
    </div>
  );
}
