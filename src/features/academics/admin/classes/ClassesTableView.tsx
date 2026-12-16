"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { UserCheck, Users, Pencil, Trash2 } from "lucide-react";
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
    <Card className="rounded-2xl py-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="[&_tr]:border-b border-slate-100 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 uppercase text-[11px] font-semibold tracking-wider">
              <tr>
                <th className="px-6 py-3.5">Class Details</th>
                <th className="px-6 py-3.5">Section</th>
                <th className="px-6 py-3.5">Teacher</th>
                <th className="px-6 py-3.5">Occupancy</th>
                <th className="px-6 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
              <LazyMotion features={domMax}>
                {classes.map((cls, index) => {
                  const percentage = cls.capacity > 0 ? Math.round((cls.studentCount / cls.capacity) * 100) : 0;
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
                    <td className="px-6 py-4">
                      <span className="font-semibold text-foreground">
                        <HighlightText text={cls.name} query={highlight} />
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className="rounded-full border-slate-200/90 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/80 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-zinc-300">
                        Section {cls.section}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <UserCheck className="size-3.5 text-[#0D9488] dark:text-teal-400" />
                        <span className="text-foreground">
                          {cls.classTeacher ? <HighlightText text={cls.classTeacher} query={highlight} /> : "Unassigned"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 min-w-[160px]">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between text-[11px] font-medium">
                          <span className="text-muted-foreground">{cls.studentCount}/{cls.capacity} Students</span>
                          <span className={percentage >= 90 ? "text-red-500 font-semibold" : "text-[#0D9488] dark:text-teal-400 font-semibold"}>{percentage}%</span>
                        </div>
                        <Progress value={percentage} className={`h-1.5 rounded-full ${getProgressColor(percentage)}`} />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-full gap-1.5 px-3.5 text-xs font-semibold border-[#0D9488]/30 bg-[#E6F4F1]/70 text-[#0D9488] hover:bg-[#E6F4F1] hover:text-[#0F766E] dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300 dark:hover:bg-teal-950/70 shadow-2xs"
                          onClick={() => onViewStudents(cls)}
                        >
                          <Users className="size-3.5" />
                          View Students
                        </Button>
                        {canEdit && (
                          <Button variant="ghost" size="icon" className="size-8 rounded-full text-slate-400 hover:text-[#0D9488] hover:bg-[#E6F4F1]/70 dark:hover:bg-teal-950/50" onClick={() => onEdit(cls)}>
                            <Pencil className="size-3.5" />
                          </Button>
                        )}
                        {canDelete && (
                          <Button variant="ghost" size="icon" className="size-8 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40" onClick={() => onDelete(cls)}>
                            <Trash2 className="size-3.5" />
                          </Button>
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
