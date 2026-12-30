"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GraduationCap, Eye, ExternalLink, Mail, Calendar, School, Hash, MessageSquare } from "lucide-react";
import { PromotionRecord } from "./types";
import { statusConfig } from "./utils";

interface GraduationsTableProps {
  graduations: PromotionRecord[];
  totalCount?: number;
}

const formatDate = (dateStr: string) => {
  try {
    return new Date(dateStr).toLocaleDateString();
  } catch {
    return dateStr;
  }
};

export function GraduationsTable({ graduations, totalCount }: GraduationsTableProps) {
  const { slug } = useParams<{ slug: string }>();
  const [selected, setSelected] = useState<PromotionRecord | null>(null);
  const badgeCount = totalCount ?? graduations.length;

  return (
    <>
      <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
        <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-sm sm:text-[15px] font-bold">Graduation History</CardTitle>
          <span className="inline-flex items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 px-2.5 py-0.5 text-xs font-semibold tabular-nums">
            {badgeCount}
          </span>
        </CardHeader>
        <CardContent className="p-0">
          {graduations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
              <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
                <GraduationCap className="size-6" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                No graduation records yet
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 max-w-sm leading-relaxed">
                Select a class above to graduate students. Completed graduations will appear here.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Card List (< sm) */}
              <div className="sm:hidden divide-y divide-slate-100 dark:divide-zinc-800/80">
                {graduations.map((grad) => (
                  <div
                    key={grad.id}
                    onClick={() => setSelected(grad)}
                    className="p-3.5 flex items-center justify-between gap-2.5 cursor-pointer active:bg-slate-50 dark:active:bg-zinc-800/40"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="size-9 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center text-xs font-bold shrink-0">
                        {grad.studentName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">{grad.studentName}</p>
                        <p className="text-[11px] text-muted-foreground tabular-nums truncate">
                          {grad.fromClassName} · #{grad.rollNumber || "-"} · {grad.academicYear}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(grad);
                      }}
                      className="size-8 rounded-full text-brand dark:text-blue-300 hover:bg-brand/10 shrink-0"
                      title="View details"
                    >
                      <Eye className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Desktop Table (>= sm) */}
              <div className="hidden sm:block overflow-x-auto">
                <Table>
                  <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40">
                    <TableRow className="border-b border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                      <TableHead className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Student</TableHead>
                      <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Roll No.</TableHead>
                      <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Class</TableHead>
                      <TableHead className="hidden md:table-cell px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Academic Year</TableHead>
                      <TableHead className="w-32 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 text-center">Status</TableHead>
                      <TableHead className="hidden lg:table-cell px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Graduated On</TableHead>
                      <TableHead className="w-24 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 text-right">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {graduations.map((grad) => (
                      <TableRow
                        key={grad.id}
                        onClick={() => setSelected(grad)}
                        className="border-b last:border-none border-slate-100 dark:border-zinc-800/80 hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors cursor-pointer"
                      >
                        <TableCell className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="size-8 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center text-xs font-bold shrink-0">
                              {grad.studentName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()}
                            </div>
                            <span className="font-semibold text-sm text-foreground">
                              {grad.studentName}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3 text-xs font-mono text-muted-foreground">
                          #{grad.rollNumber}
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <Badge variant="secondary" className="rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-0 text-xs font-medium px-2.5 py-0.5">
                            {grad.fromClassName}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell px-4 py-3 text-xs font-medium text-muted-foreground tabular-nums">
                          {grad.academicYear}
                        </TableCell>
                        <TableCell className="px-4 py-3 text-center">
                          <Badge
                            variant="outline"
                            className={`rounded-full text-[11px] ${statusConfig.graduated.bg} font-semibold`}
                          >
                            {statusConfig.graduated.icon}
                            <span className="ml-1">Graduated</span>
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell px-4 py-3 text-xs text-muted-foreground tabular-nums" suppressHydrationWarning>
                          {formatDate(grad.createdAt)}
                        </TableCell>
                        <TableCell className="px-5 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected(grad);
                            }}
                            className="h-8 rounded-full px-3 text-xs font-semibold text-brand dark:text-blue-300 hover:bg-brand/10 gap-1 cursor-pointer"
                          >
                            <Eye className="size-3.5" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Graduated Student Detail Dialog */}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="sm:max-w-md rounded-3xl p-5 sm:p-6 gap-4">
          <DialogHeader className="text-left space-y-1">
            <DialogTitle className="flex items-center gap-3 text-base font-bold">
              <div className="size-10 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center text-sm font-bold shrink-0">
                {selected?.studentName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate">{selected?.studentName}</p>
                <Badge
                  variant="outline"
                  className={`rounded-full text-[10px] mt-0.5 font-semibold ${statusConfig.graduated.bg}`}
                >
                  Graduated
                </Badge>
              </div>
            </DialogTitle>
            <DialogDescription className="sr-only">
              Graduated student record details
            </DialogDescription>
          </DialogHeader>

          {selected && (
            <div className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-slate-50/80 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 p-3">
                  <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                    <Hash className="size-3.5 text-brand dark:text-blue-400" />
                    <span>Roll No.</span>
                  </div>
                  <p className="font-semibold text-foreground font-mono">#{selected.rollNumber || "—"}</p>
                </div>
                <div className="rounded-xl bg-slate-50/80 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 p-3">
                  <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                    <School className="size-3.5 text-brand dark:text-blue-400" />
                    <span>Last Class</span>
                  </div>
                  <p className="font-semibold text-foreground">{selected.fromClassName}</p>
                </div>
                <div className="rounded-xl bg-slate-50/80 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 p-3">
                  <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                    <GraduationCap className="size-3.5 text-brand dark:text-blue-400" />
                    <span>Academic Year</span>
                  </div>
                  <p className="font-semibold text-foreground tabular-nums">{selected.academicYear}</p>
                </div>
                <div className="rounded-xl bg-slate-50/80 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 p-3">
                  <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                    <Calendar className="size-3.5 text-brand dark:text-blue-400" />
                    <span>Graduated On</span>
                  </div>
                  <p className="font-semibold text-foreground tabular-nums" suppressHydrationWarning>
                    {formatDate(selected.createdAt)}
                  </p>
                </div>
              </div>

              {selected.studentEmail && (
                <div className="rounded-xl bg-slate-50/80 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 p-3 flex items-center gap-2">
                  <Mail className="size-3.5 text-brand dark:text-blue-400 shrink-0" />
                  <span className="font-medium text-foreground truncate">{selected.studentEmail}</span>
                </div>
              )}

              {selected.remarks && (
                <div className="rounded-xl bg-slate-50/80 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 p-3 flex items-start gap-2">
                  <MessageSquare className="size-3.5 text-brand dark:text-blue-400 shrink-0 mt-0.5" />
                  <span className="text-foreground">{selected.remarks}</span>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setSelected(null)}
                  className="h-9 rounded-full px-4 text-xs font-medium"
                >
                  Close
                </Button>
                <Button
                  asChild
                  className="h-9 rounded-full px-4 text-xs font-semibold bg-brand hover:bg-brand/90 text-white gap-1.5"
                >
                  <Link href={`/${slug}/graduated/${encodeURIComponent(selected.studentId)}`}>
                    View Profile
                    <ExternalLink className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
