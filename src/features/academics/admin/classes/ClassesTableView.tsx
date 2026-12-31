"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserCheck, Users, Pencil, Trash2, MoreVertical } from "lucide-react";
import { LazyMotion, domMax, m } from "framer-motion";
import { HighlightText } from "@/components/shared/highlight-text";
import type { ClassInfo } from "@/types";

const premiumLayoutTransition = {
  type: "spring",
  stiffness: 280,
  damping: 28,
  mass: 0.7
} as const;

interface ClassesTableViewProps {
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

export function ClassesTableView({
  classes,
  enter,
  canEdit,
  canDelete,
  onViewStudents,
  onEdit,
  onDelete,
  getProgressColor,
  highlight,
}: ClassesTableViewProps) {
  return (
    <Card className="rounded-2xl py-0 gap-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="[&_tr]:border-b border-slate-100 dark:border-zinc-800 text-slate-400 dark:text-zinc-500 uppercase text-[11px] font-semibold tracking-wider">
              <tr>
                <th className="h-12 px-6 text-left align-middle whitespace-nowrap">Class</th>
                <th className="h-12 px-6 text-left align-middle whitespace-nowrap">Section</th>
                <th className="h-12 px-6 text-left align-middle whitespace-nowrap">Teacher</th>
                <th className="h-12 px-6 text-left align-middle whitespace-nowrap">Occupancy</th>
                <th className="h-12 px-6 text-right align-middle whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
              <LazyMotion features={domMax}>
                {classes.map((cls, index) => {
                  const percentage = cls.capacity > 0 ? Math.round((cls.studentCount / cls.capacity) * 100) : 0;
                  const sectionLabel = cls.section.replace(/^section\s+/i, "");
                  return (
                  <m.tr
                    key={cls.id}
                    id={`class-item-${cls.id}`}
                    layoutId={`class-${cls.id}`}
                    initial={enter ? { y: 6 } : undefined}
                    animate={{ y: 0 }}
                    transition={enter ? { ...premiumLayoutTransition, delay: Math.min(index, 10) * 0.03 } : premiumLayoutTransition}
                    className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="px-6 py-4 align-middle whitespace-nowrap">
                      <span className="font-semibold text-foreground">
                        <HighlightText text={cls.name} query={highlight} />
                      </span>
                    </td>
                    <td className="px-6 py-4 align-middle whitespace-nowrap">
                      <Badge variant="secondary" className="rounded-full bg-slate-100 dark:bg-zinc-800 border-0 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-zinc-300">
                        {sectionLabel}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 align-middle whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <UserCheck className="size-3.5 text-muted-foreground/80 shrink-0" />
                        <span className={cls.classTeacher ? "text-foreground" : "text-muted-foreground"}>
                          {cls.classTeacher ? <HighlightText text={cls.classTeacher} query={highlight} /> : "Unassigned"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 align-middle min-w-[160px]">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between text-[11px] font-medium">
                          <span className="text-muted-foreground tabular-nums">{cls.studentCount}/{cls.capacity} Students</span>
                          <span className={`tabular-nums ${percentage >= 90 ? "text-red-500 font-semibold" : "text-brand dark:text-blue-400 font-semibold"}`}>{percentage}%</span>
                        </div>
                        <Progress value={percentage} className={`h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 ${getProgressColor(percentage)}`} />
                      </div>
                    </td>
                    <td className="px-6 py-4 align-middle whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-full gap-1.5 px-3.5 text-xs font-semibold border-brand/30 bg-brand/10 text-brand hover:bg-brand/15 dark:border-brand/40 dark:bg-brand/15 dark:text-blue-300 dark:hover:bg-brand/25 shadow-2xs cursor-pointer"
                          onClick={() => onViewStudents(cls)}
                        >
                          <Users className="size-3.5" />
                          View Students
                        </Button>
                        {(canEdit || canDelete) && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-8 rounded-full text-muted-foreground hover:text-foreground shrink-0 cursor-pointer focus-visible:ring-0">
                                <MoreVertical className="size-4" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-40 rounded-2xl p-1.5">
                              {canEdit && (
                                <DropdownMenuItem onClick={() => onEdit(cls)} className="cursor-pointer rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium">
                                  <Pencil className="size-4 text-muted-foreground shrink-0" />
                                  <span>Edit Class</span>
                                </DropdownMenuItem>
                              )}
                              {canEdit && canDelete && <DropdownMenuSeparator className="my-1" />}
                              {canDelete && (
                                <DropdownMenuItem
                                  onClick={() => onDelete(cls)}
                                  className="cursor-pointer rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400 focus:bg-red-50 dark:focus:bg-red-950/30"
                                >
                                  <Trash2 className="size-4 shrink-0" />
                                  <span>Delete Class</span>
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </td>
                  </m.tr>
                );
                })}
              </LazyMotion>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
