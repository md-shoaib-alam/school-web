"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Eye, MoreVertical, Mail, Briefcase, GraduationCap } from "lucide-react";
import { LazyMotion, domMax, m, AnimatePresence } from "framer-motion";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HighlightText } from "@/components/shared/highlight-text";
import type { TeacherInfo } from "./types";

const premiumLayoutTransition = {
  type: "spring",
  stiffness: 280,
  damping: 28,
  mass: 0.7
} as const;

interface TeachersTableViewProps {
  teachers: TeacherInfo[];
  /** First paint only: items arrive with a staggered fade instead of the view-switch travel. */
  enter?: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (t: TeacherInfo) => void;
  onDelete: (id: string) => void;
  deletingId: string | null;
  setDeletingId: (id: string | null) => void;
  onView: (t: TeacherInfo) => void;
  highlight?: string;
}

export function TeachersTableView({
  teachers,
  enter,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  deletingId,
  setDeletingId,
  onView,
  highlight,
}: TeachersTableViewProps) {
  const deletingTeacher = teachers.find((t) => t.id === deletingId) ?? null;

  return (
    <>
      {/* Mobile Card List */}
      <div className="sm:hidden space-y-2.5 mb-4">
        {teachers.map((teacher) => {
          const initials = teacher.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
          return (
            <div
              key={teacher.id}
              id={`teacher-mobile-item-${teacher.id}`}
              onClick={() => onView(teacher)}
              className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 shadow-2xs active:scale-[0.99] transition-transform cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar className="size-10 shrink-0 border border-brand/15">
                    <AvatarFallback className="bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 text-xs font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm text-foreground truncate">
                      <HighlightText text={teacher.name} query={highlight} />
                    </h3>
                    {teacher.email && (
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground truncate mt-0.5">
                        <Mail className="size-3 shrink-0 text-muted-foreground/80" />
                        <span className="truncate"><HighlightText text={teacher.email} query={highlight} /></span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="size-7 rounded-full text-muted-foreground">
                        <MoreVertical className="size-4" aria-hidden="true" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44 rounded-2xl">
                      <DropdownMenuItem onClick={() => onView(teacher)} className="cursor-pointer">
                        <Eye className="mr-2 h-4 w-4" aria-hidden="true" />
                        <span>View Details</span>
                      </DropdownMenuItem>
                      {canEdit && (
                        <DropdownMenuItem onClick={() => onEdit(teacher)} className="cursor-pointer">
                          <Pencil className="mr-2 h-4 w-4" aria-hidden="true" />
                          <span>Edit Teacher</span>
                        </DropdownMenuItem>
                      )}
                      {canDelete && (
                        <DropdownMenuItem
                          className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/20"
                          onSelect={() => setDeletingId(teacher.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                          <span>Move to Trash</span>
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mt-2.5 pt-2.5 border-t border-slate-100 dark:border-zinc-800/80">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 px-2.5 py-0.5 text-[11px] font-medium tabular-nums">
                  <Briefcase className="size-3 text-muted-foreground" />
                  {teacher.experience ? teacher.experience.replace(/^1\s+years$/i, "1 year") : "New"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 px-2.5 py-0.5 text-[11px] font-medium">
                  <GraduationCap className="size-3 text-muted-foreground" />
                  {teacher.qualification || "N/A"}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table View */}
      <Card className="hidden sm:block rounded-2xl py-0 gap-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden mb-4">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 dark:bg-zinc-800/40 [&_tr]:border-b border-slate-100 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 uppercase text-[11px] font-semibold tracking-wider">
                <tr>
                  <th className="px-4 py-3.5 sm:px-6">Teacher</th>
                  <th className="px-4 py-3.5 sm:px-6">Experience</th>
                  <th className="px-4 py-3.5 sm:px-6 hidden lg:table-cell">Qualification</th>
                  <th className="px-4 py-3.5 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                <LazyMotion features={domMax}>
                  <AnimatePresence mode="popLayout">
                    {teachers.map((teacher, index) => {
                      const initials = teacher.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
                      return (
                        <m.tr 
                          key={teacher.id} 
                          id={`teacher-item-${teacher.id}`}
                          layoutId={`teacher-${teacher.id}`}
                          initial={enter ? { y: 6 } : undefined}
                          animate={{ y: 0 }}
                          transition={enter ? { ...premiumLayoutTransition, delay: Math.min(index, 10) * 0.03 } : premiumLayoutTransition}
                          className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer"
                          onClick={() => onView(teacher)}
                        >
                          <TableCell className="px-4 py-3.5 sm:px-6">
                            <div className="flex items-center gap-3 min-w-0">
                              <Avatar className="size-9 shrink-0 border border-brand/15">
                                <AvatarFallback className="bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 text-xs font-bold">
                                  {initials}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col min-w-0">
                                <span className="font-semibold text-foreground truncate">
                                  <HighlightText text={teacher.name} query={highlight} />
                                </span>
                                <span className="text-xs text-muted-foreground truncate">
                                  <HighlightText text={teacher.email} query={highlight} />
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="px-4 py-3.5 sm:px-6 text-slate-600 dark:text-zinc-300 font-medium tabular-nums whitespace-nowrap">
                            {teacher.experience ? teacher.experience.replace(/^1\s+years$/i, "1 year") : <span className="text-muted-foreground font-normal">—</span>}
                          </TableCell>
                          <TableCell className="px-4 py-3.5 sm:px-6 hidden lg:table-cell whitespace-nowrap">
                            <Badge variant="secondary" className="rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-0 font-medium text-xs px-2.5 py-0.5">
                              {teacher.qualification || "N/A"}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-4 py-3.5 sm:px-6 whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                              {/* Desktop/Tablet Actions (md and above) */}
                              <div className="hidden md:flex items-center gap-1">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  aria-label={`View ${teacher.name}`}
                                  className="size-8 rounded-full text-muted-foreground hover:text-brand dark:hover:text-blue-300 hover:bg-brand/10 dark:hover:bg-brand/20 cursor-pointer" 
                                  onClick={() => onView(teacher)}
                                  title="View Details"
                                >
                                  <Eye className="size-3.5" aria-hidden="true" />
                                </Button>
                                {canEdit && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Edit ${teacher.name}`}
                                    className="size-8 rounded-full text-muted-foreground hover:text-brand dark:hover:text-blue-300 hover:bg-brand/10 dark:hover:bg-brand/20 cursor-pointer"
                                    onClick={() => onEdit(teacher)}
                                    title="Edit Teacher"
                                  >
                                    <Pencil className="size-3.5" aria-hidden="true" />
                                  </Button>
                                )}
                                {canDelete && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Move ${teacher.name} to Trash`}
                                    className="size-8 rounded-full text-muted-foreground hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                                    onClick={() => setDeletingId(teacher.id)}
                                    title="Move to Trash"
                                  >
                                    <Trash2 className="size-3.5" aria-hidden="true" />
                                  </Button>
                                )}
                              </div>

                              {/* Small Tablet Actions (sm to md) */}
                              <div className="md:hidden">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="size-8 rounded-full">
                                      <MoreVertical className="size-4" aria-hidden="true" />
                                      <span className="sr-only">Open menu</span>
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-44 rounded-2xl">
                                    <DropdownMenuItem onClick={() => onView(teacher)} className="cursor-pointer">
                                      <Eye className="mr-2 h-4 w-4" aria-hidden="true" />
                                      <span>View Details</span>
                                    </DropdownMenuItem>
                                    {canEdit && (
                                      <DropdownMenuItem onClick={() => onEdit(teacher)} className="cursor-pointer">
                                        <Pencil className="mr-2 h-4 w-4" aria-hidden="true" />
                                        <span>Edit Teacher</span>
                                      </DropdownMenuItem>
                                    )}
                                    {canDelete && (
                                      <DropdownMenuItem
                                        className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/20"
                                        onSelect={() => setDeletingId(teacher.id)}
                                      >
                                        <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                                        <span>Move to Trash</span>
                                      </DropdownMenuItem>
                                    )}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </div>
                          </TableCell>
                        </m.tr>
                      );
                    })}
                  </AnimatePresence>
                </LazyMotion>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {canDelete && (
        <AlertDialog
          open={Boolean(deletingTeacher)}
          onOpenChange={(open) => {
            if (!open) setDeletingId(null);
          }}
        >
          <AlertDialogContent className="rounded-3xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Move Teacher to Trash</AlertDialogTitle>
              <AlertDialogDescription>
                This will move <strong>{deletingTeacher?.name}</strong> to Trash. They can be restored within 30 days before permanent deletion.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-full" onClick={() => setDeletingId(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="rounded-full bg-red-600 hover:bg-red-700 text-white"
                onClick={() => deletingTeacher && onDelete(deletingTeacher.id)}
              >
                Move to Trash
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  );
}

function TableCell({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={className}>{children}</td>;
}
