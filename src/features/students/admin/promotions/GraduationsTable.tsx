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
        <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800 flex flex-row items-center justify-between gap-2">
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
                    className="p-3.5 space-y-2.5 cursor-pointer active:bg-slate-50 dark:active:bg-zinc-800/40"
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="size-9 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center text-xs font-semibold shrink-0">
                          {grad.studentName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-foreground truncate">{grad.studentName}</p>
                          <p className="text-[11px] font-mono text-muted-foreground tabular-nums truncate">
                            #{grad.rollNumber || "—"} · {grad.academicYear}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={`rounded-full text-[10.5px] font-semibold px-2 py-0.5 shrink-0 ${statusConfig.graduated.bg}`}
                      >
                        {statusConfig.graduated.icon}
                        <span className="ml-1">Graduated</span>
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Badge variant="secondary" className="rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border-0 text-[11px] font-medium px-2.5 py-0.5 shrink-0">
                          {grad.fromClassName}
                        </Badge>
                        <span className="text-[11px] text-muted-foreground tabular-nums truncate" suppressHydrationWarning>
                          {formatDate(grad.createdAt)}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected(grad);
                        }}
                        className="h-7 rounded-full px-3 text-xs font-semibold text-brand dark:text-blue-300 bg-brand/10 hover:bg-brand/15 border border-brand/25 gap-1 shrink-0 cursor-pointer"
                      >
                        <Eye className="size-3" />
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table (>= sm) */}
              <div className="hidden sm:block overflow-x-auto">
                <Table>
                  <TableHeader className="bg-transparent">
                    <TableRow className="border-b border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                      <TableHead className="h-12 px-5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Student</TableHead>
                      <TableHead className="h-12 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Roll No.</TableHead>
                      <TableHead className="h-12 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Class</TableHead>
                      <TableHead className="hidden md:table-cell h-12 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Academic Year</TableHead>
                      <TableHead className="h-12 w-32 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-center whitespace-nowrap">Status</TableHead>
                      <TableHead className="hidden lg:table-cell h-12 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 whitespace-nowrap">Graduated On</TableHead>
                      <TableHead className="h-12 w-28 px-5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 text-right whitespace-nowrap">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {graduations.map((grad) => (
                      <TableRow
                        key={grad.id}
                        onClick={() => setSelected(grad)}
                        className="border-b last:border-none border-slate-100 dark:border-zinc-800/80 hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer"
                      >
                        <TableCell className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="size-8 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center text-[11px] font-semibold shrink-0">
                              {grad.studentName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()}
                            </div>
                            <span className="font-medium text-sm text-foreground">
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
                            className="h-8 rounded-full px-3.5 text-xs font-semibold text-brand dark:text-blue-300 bg-brand/10 hover:bg-brand/15 hover:text-brand dark:hover:text-blue-200 border border-brand/25 gap-1.5 cursor-pointer"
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
        <DialogContent className="sm:max-w-[480px] rounded-3xl bg-card p-5 sm:p-6 gap-5">
          <DialogHeader className="text-left pb-4 border-b border-slate-100 dark:border-zinc-800">
            <DialogTitle className="flex items-center gap-3.5 text-base sm:text-lg font-bold tracking-tight">
              <div className="size-11 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center text-sm font-semibold shrink-0">
                {selected?.studentName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="min-w-0 space-y-1">
                <p className="truncate leading-tight">{selected?.studentName}</p>
                <Badge
                  variant="outline"
                  className={`rounded-full text-[11px] font-semibold px-2.5 py-0.5 ${statusConfig.graduated.bg}`}
                >
                  {statusConfig.graduated.icon}
                  <span className="ml-1">Graduated</span>
                </Badge>
              </div>
            </DialogTitle>
            <DialogDescription className="sr-only">
              Graduated student record details
            </DialogDescription>
          </DialogHeader>

          {selected && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-50/70 dark:bg-zinc-800/40 border border-slate-200/70 dark:border-zinc-800 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                    <Hash className="size-3.5 text-brand dark:text-blue-400 shrink-0" />
                    <span>Roll No.</span>
                  </div>
                  <p className="text-sm font-semibold text-foreground font-mono tabular-nums">#{selected.rollNumber || "—"}</p>
                </div>
                <div className="rounded-2xl bg-slate-50/70 dark:bg-zinc-800/40 border border-slate-200/70 dark:border-zinc-800 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                    <School className="size-3.5 text-brand dark:text-blue-400 shrink-0" />
                    <span>Last Class</span>
                  </div>
                  <p className="text-sm font-semibold text-foreground">{selected.fromClassName}</p>
                </div>
                <div className="rounded-2xl bg-slate-50/70 dark:bg-zinc-800/40 border border-slate-200/70 dark:border-zinc-800 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                    <GraduationCap className="size-3.5 text-brand dark:text-blue-400 shrink-0" />
                    <span>Academic Year</span>
                  </div>
                  <p className="text-sm font-semibold text-foreground tabular-nums">{selected.academicYear}</p>
                </div>
                <div className="rounded-2xl bg-slate-50/70 dark:bg-zinc-800/40 border border-slate-200/70 dark:border-zinc-800 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                    <Calendar className="size-3.5 text-brand dark:text-blue-400 shrink-0" />
                    <span>Graduated On</span>
                  </div>
                  <p className="text-sm font-semibold text-foreground tabular-nums" suppressHydrationWarning>
                    {formatDate(selected.createdAt)}
                  </p>
                </div>
              </div>

              {selected.studentEmail && (
                <div className="rounded-2xl bg-slate-50/70 dark:bg-zinc-800/40 border border-slate-200/70 dark:border-zinc-800 px-3.5 py-3 flex items-center gap-2.5">
                  <Mail className="size-4 text-brand dark:text-blue-400 shrink-0" />
                  <span className="text-xs sm:text-sm font-medium text-foreground truncate">{selected.studentEmail}</span>
                </div>
              )}

              {selected.remarks && (
                <div className="rounded-2xl bg-slate-50/70 dark:bg-zinc-800/40 border border-slate-200/70 dark:border-zinc-800 px-3.5 py-3 flex items-start gap-2.5">
                  <MessageSquare className="size-4 text-brand dark:text-blue-400 shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-foreground leading-relaxed">{selected.remarks}</span>
                </div>
              )}

              <div className="pt-3 mt-1 border-t border-slate-100 dark:border-zinc-800 flex flex-row justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setSelected(null)}
                  className="h-10 rounded-full px-5 text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Close
                </Button>
                <Button
                  asChild
                  className="h-10 rounded-full px-5 text-xs sm:text-sm font-semibold bg-brand hover:bg-brand/90 text-white gap-1.5 cursor-pointer"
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
