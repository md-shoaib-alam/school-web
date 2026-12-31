"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BookOpen, Pencil, Trash2, MoreVertical } from "lucide-react";
import { HighlightText } from "@/components/shared/highlight-text";
import { LazyMotion, domMax, m, AnimatePresence } from "framer-motion";

const premiumLayoutTransition = {
  type: "spring",
  stiffness: 280,
  damping: 28,
  mass: 0.7
} as const;

interface SubjectsTableViewProps {
  filtered: any[];
  /** First paint only: items arrive with a staggered fade instead of the view-switch travel. */
  enter?: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (s: any) => void;
  onDelete: (s: any) => void;
  highlight?: string;
}

export function SubjectsTableView({
  filtered,
  enter,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  highlight,
}: SubjectsTableViewProps) {
  return (
    <Card className="rounded-2xl py-0 gap-0 border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800">
        <div>
          <CardTitle className="text-sm font-semibold">Subject List</CardTitle>
          <CardDescription className="text-xs">{filtered.length} subjects found</CardDescription>
        </div>
        <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums">
          {filtered.length}
        </span>
      </CardHeader>
      <CardContent className="p-0">
        {/* Mobile Compact List (< sm) */}
        <div className="sm:hidden divide-y divide-slate-100 dark:divide-zinc-800/80">
          {filtered.map((subject) => {
            const isAssigned = subject.teacherName && subject.teacherName !== "Not Assigned";
            return (
              <div key={subject.id} id={`subject-mobile-${subject.id}`} className="p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="size-9 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center shrink-0">
                      <BookOpen className="size-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        <HighlightText text={subject.name} query={highlight} />
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        <span className="font-mono uppercase">
                          <HighlightText text={subject.code} query={highlight} />
                        </span>
                        {" · "}
                        <span>
                          <HighlightText text={subject.className} query={highlight} />
                        </span>
                      </p>
                    </div>
                  </div>
                  {(canEdit || canDelete) && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Actions for ${subject.name}`}
                          className="size-8 rounded-full text-muted-foreground hover:text-foreground shrink-0 cursor-pointer focus-visible:ring-0"
                        >
                          <MoreVertical className="size-4" aria-hidden="true" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40 rounded-2xl p-1.5">
                        {canEdit && (
                          <DropdownMenuItem
                            onClick={() => onEdit(subject)}
                            className="cursor-pointer rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium"
                          >
                            <Pencil className="size-4 text-muted-foreground shrink-0" aria-hidden="true" />
                            <span>Edit Subject</span>
                          </DropdownMenuItem>
                        )}
                        {canEdit && canDelete && <DropdownMenuSeparator className="my-1" />}
                        {canDelete && (
                          <DropdownMenuItem
                            onClick={() => onDelete(subject)}
                            className="cursor-pointer rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400 focus:bg-red-50 dark:focus:bg-red-950/30"
                          >
                            <Trash2 className="size-4 shrink-0" aria-hidden="true" />
                            <span>Delete Subject</span>
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pl-11.5">
                  <span className="text-[11px] text-muted-foreground truncate">
                    {isAssigned ? <HighlightText text={subject.teacherName} query={highlight} /> : "No teacher assigned"}
                  </span>
                  {isAssigned ? (
                    <Badge variant="outline" className="rounded-full bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/25 text-[10px] font-semibold px-2 py-0.5 shadow-none shrink-0">
                      Active
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60 text-[10px] font-semibold px-2 py-0.5 shadow-none shrink-0">
                      Unassigned
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table (>= sm) */}
        <div className="hidden sm:block overflow-x-auto">
          <Table>
            <TableHeader className="text-slate-400 dark:text-zinc-500 uppercase text-[11px] font-semibold tracking-wider">
              <TableRow className="border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                <TableHead className="h-12 px-5 text-left align-middle whitespace-nowrap text-slate-400 dark:text-zinc-500">Subject Name</TableHead>
                <TableHead className="hidden sm:table-cell h-12 text-left align-middle whitespace-nowrap text-slate-400 dark:text-zinc-500">Code</TableHead>
                <TableHead className="hidden sm:table-cell h-12 text-left align-middle whitespace-nowrap text-slate-400 dark:text-zinc-500">Class</TableHead>
                <TableHead className="hidden md:table-cell h-12 text-left align-middle whitespace-nowrap text-slate-400 dark:text-zinc-500">Teacher</TableHead>
                <TableHead className="w-24 h-12 text-center align-middle whitespace-nowrap text-slate-400 dark:text-zinc-500">Status</TableHead>
                <TableHead className="w-20 h-12 px-5 text-right align-middle whitespace-nowrap text-slate-400 dark:text-zinc-500">
                  {(canEdit || canDelete) && "Actions"}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <LazyMotion features={domMax}>
                <AnimatePresence mode="popLayout">
                  {filtered.map((subject, index) => (
                    <m.tr
                      key={subject.id}
                      id={`subject-item-${subject.id}`}
                      layoutId={`subject-${subject.id}`}
                      initial={enter ? { y: 6 } : undefined}
                      animate={{ y: 0 }}
                      transition={enter ? { ...premiumLayoutTransition, delay: Math.min(index, 10) * 0.03 } : premiumLayoutTransition}
                      className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors border-b border-slate-100 dark:border-zinc-800/80 last:border-none"
                    >
                      <TableCell className="px-5 py-3.5 align-middle">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="size-8 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center shrink-0">
                            <BookOpen className="size-4" aria-hidden="true" />
                          </div>
                          <span className="font-semibold text-sm text-foreground truncate">
                            <HighlightText text={subject.name} query={highlight} />
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell align-middle whitespace-nowrap">
                        <code className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[11px] font-mono font-medium">
                          <HighlightText text={subject.code} query={highlight} />
                        </code>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell align-middle whitespace-nowrap">
                        <Badge variant="secondary" className="rounded-full bg-slate-100 dark:bg-zinc-800 border-0 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:text-zinc-300">
                          <HighlightText text={subject.className} query={highlight} />
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell align-middle text-sm whitespace-nowrap">
                        {subject.teacherName && subject.teacherName !== "Not Assigned" ? (
                          <div className="flex items-center gap-2">
                            <div className="size-6 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center text-[10px] font-semibold shrink-0">
                              {subject.teacherName.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                            </div>
                            <span className="text-slate-700 dark:text-zinc-200"><HighlightText text={subject.teacherName} query={highlight} /></span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground italic text-xs">Not Assigned</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center align-middle whitespace-nowrap">
                        {subject.teacherName && subject.teacherName !== "Not Assigned" ? (
                          <Badge variant="outline" className="rounded-full bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/25 text-[11px] font-semibold px-2.5 py-0.5 shadow-none">
                            Active
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60 text-[11px] font-semibold px-2.5 py-0.5 shadow-none">
                            Unassigned
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="px-5 text-right align-middle whitespace-nowrap">
                        {(canEdit || canDelete) && (
                          <div className="flex items-center justify-end">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Actions for ${subject.name}`}
                                  className="size-8 rounded-full text-muted-foreground hover:text-foreground cursor-pointer focus-visible:ring-0"
                                >
                                  <MoreVertical className="size-4" aria-hidden="true" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40 rounded-2xl p-1.5">
                                {canEdit && (
                                  <DropdownMenuItem
                                    onClick={() => onEdit(subject)}
                                    className="cursor-pointer rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium"
                                  >
                                    <Pencil className="size-4 text-muted-foreground shrink-0" aria-hidden="true" />
                                    <span>Edit Subject</span>
                                  </DropdownMenuItem>
                                )}
                                {canEdit && canDelete && <DropdownMenuSeparator className="my-1" />}
                                {canDelete && (
                                  <DropdownMenuItem
                                    onClick={() => onDelete(subject)}
                                    className="cursor-pointer rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400 focus:bg-red-50 dark:focus:bg-red-950/30"
                                  >
                                    <Trash2 className="size-4 shrink-0" aria-hidden="true" />
                                    <span>Delete Subject</span>
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        )}
                      </TableCell>
                    </m.tr>
                  ))}
                </AnimatePresence>
              </LazyMotion>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
