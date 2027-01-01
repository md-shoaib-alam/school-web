"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Layers, Users, Pencil, Trash2, MoreVertical } from "lucide-react";
import type { FeeStructure } from "../types";

interface FeeStructuresTableProps {
  loading: boolean;
  filtered: FeeStructure[];
  canEdit: boolean;
  canDelete: boolean;
  onAssign: (s: FeeStructure) => void;
  onEdit: (s: FeeStructure) => void;
  onDelete: (id: string) => void;
  deleting: boolean;
}

export function FeeStructuresTable({
  loading,
  filtered,
  canEdit,
  canDelete,
  onAssign,
  onEdit,
  onDelete,
  deleting,
}: FeeStructuresTableProps) {
  const [deleteTarget, setDeleteTarget] = useState<FeeStructure | null>(null);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Fee Structures</CardTitle>
        <CardDescription>{filtered.length} structures found</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-4 sm:p-6 space-y-3">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}
          </div>
        ) : (
          <>
            {/* Mobile 1-per-row Card Grid */}
            <div className="sm:hidden p-2.5 bg-slate-50/40 dark:bg-zinc-950/30">
              {filtered.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Layers className="size-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No fee structures found</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5">
                  {filtered.map(s => (
                    <div key={s.id} className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2.5 shadow-2xs">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-foreground truncate">{s.feeCategoryName}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{s.className} · {s.academicYear}</p>
                        </div>
                        <span className="text-sm font-bold text-foreground tabular-nums shrink-0">₹{s.amount.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-3 rounded-full text-xs gap-1.5 border-brand/30 text-brand bg-brand/10 hover:bg-brand/15 dark:text-blue-300 disabled:opacity-50"
                          onClick={() => onAssign(s)}
                          disabled={s.feeCategoryStatus === 'inactive'}
                        >
                          <Users className="size-3" />
                          <span>Assign</span>
                        </Button>
                        {(canEdit || canDelete) && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button
                                type="button"
                                aria-label={`Actions for ${s.feeCategoryName} ${s.className}`}
                                className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                              >
                                <MoreVertical className="size-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44 rounded-2xl border-slate-200/90 dark:border-zinc-800 p-1.5 shadow-lg">
                              {canEdit && (
                                <DropdownMenuItem
                                  onClick={() => onEdit(s)}
                                  className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                                >
                                  <Pencil className="size-4 text-brand dark:text-blue-400" />
                                  Edit Structure
                                </DropdownMenuItem>
                              )}
                              {canEdit && canDelete && <DropdownMenuSeparator className="my-1" />}
                              {canDelete && (
                                <DropdownMenuItem
                                  disabled={deleting}
                                  onClick={() => setDeleteTarget(s)}
                                  className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium text-rose-600 focus:text-rose-600 dark:text-rose-400 dark:focus:text-rose-400 cursor-pointer"
                                >
                                  <Trash2 className="size-4" />
                                  Delete Structure
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
              <Table>
                <TableHeader className="bg-transparent">
                  <TableRow className="border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                    <TableHead className="h-12 pl-5 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Category</TableHead>
                    <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Class</TableHead>
                    <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Amount</TableHead>
                    <TableHead className="hidden md:table-cell h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Academic Year</TableHead>
                    <TableHead className="h-12 text-center text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Assign</TableHead>
                    {(canEdit || canDelete) && <TableHead className="h-12 pr-5 w-20 text-right text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                        <Layers className="size-10 mx-auto mb-2 opacity-30" />
                        <p>No fee structures found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map(s => (
                      <TableRow key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                        <TableCell className="pl-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{s.feeCategoryName}</span>
                            <span className="text-xs text-muted-foreground">({s.feeCategoryCode})</span>
                            {s.feeCategoryStatus === 'inactive' && (
                              <Badge variant="secondary" className="bg-muted text-foreground border-0 h-5 px-2 rounded-full text-[10px]">
                                Inactive
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="py-3.5">
                          <Badge variant="outline" className="rounded-full font-normal">{s.className}</Badge>
                        </TableCell>
                        <TableCell className="font-semibold text-foreground py-3.5 tabular-nums">₹{s.amount.toLocaleString()}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm text-muted-foreground py-3.5">{s.academicYear}</TableCell>
                        <TableCell className="text-center py-3.5">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-7 px-3 rounded-full text-xs gap-1.5 hover:bg-brand/10 hover:text-brand hover:border-brand/30 dark:hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed" 
                            onClick={() => onAssign(s)}
                            disabled={s.feeCategoryStatus === 'inactive'}
                            title={s.feeCategoryStatus === 'inactive' ? 'Cannot assign fees under inactive category' : 'Assign to students'}
                          >
                            <Users className="size-3.5" />
                            <span>Assign</span>
                          </Button>
                        </TableCell>
                        {(canEdit || canDelete) && (
                          <TableCell className="pr-5 text-right py-3.5">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={`Actions for ${s.feeCategoryName} ${s.className}`}
                                  className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                                >
                                  <MoreVertical className="size-4" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-44 rounded-2xl border-slate-200/90 dark:border-zinc-800 p-1.5 shadow-lg">
                                {canEdit && (
                                  <DropdownMenuItem
                                    onClick={() => onEdit(s)}
                                    className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                                  >
                                    <Pencil className="size-4 text-brand dark:text-blue-400" />
                                    Edit Structure
                                  </DropdownMenuItem>
                                )}
                                {canEdit && canDelete && <DropdownMenuSeparator className="my-1" />}
                                {canDelete && (
                                  <DropdownMenuItem
                                    disabled={deleting}
                                    onClick={() => setDeleteTarget(s)}
                                    className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium text-rose-600 focus:text-rose-600 dark:text-rose-400 dark:focus:text-rose-400 cursor-pointer"
                                  >
                                    <Trash2 className="size-4" />
                                    Delete Structure
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </CardContent>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Fee Structure</AlertDialogTitle>
            <AlertDialogDescription>
              Delete the {deleteTarget?.feeCategoryName} structure for {deleteTarget?.className}? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) onDelete(deleteTarget.id);
                setDeleteTarget(null);
              }}
              disabled={deleting}
              className="rounded-full bg-rose-600 hover:bg-rose-700 text-white border-none"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
