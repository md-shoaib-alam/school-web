"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Layers, Users, Pencil, Trash2 } from "lucide-react";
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
                        <span className="text-sm font-bold text-[#0D9488] tabular-nums shrink-0">₹{s.amount.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-3 rounded-full text-xs gap-1.5 border-[#0D9488]/30 text-[#0D9488] bg-[#E6F4F1]/50 hover:bg-[#E6F4F1] disabled:opacity-50"
                          onClick={() => onAssign(s)}
                          disabled={s.feeCategoryStatus === 'inactive'}
                        >
                          <Users className="size-3" />
                          <span>Assign</span>
                        </Button>
                        {(canEdit || canDelete) && (
                          <div className="flex items-center gap-1 shrink-0">
                            {canEdit && (
                              <Button variant="outline" size="icon" className="size-7 rounded-full text-[#0D9488] border-[#0D9488]/30" onClick={() => onEdit(s)}><Pencil className="size-3" /></Button>
                            )}
                            {canDelete && (
                              <Button variant="outline" size="icon" className="size-7 rounded-full text-red-500 border-red-200" onClick={() => onDelete(s.id)} disabled={deleting}><Trash2 className="size-3" /></Button>
                            )}
                          </div>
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
                <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40">
                  <TableRow>
                    <TableHead className="pl-5 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Category</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Class</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Amount</TableHead>
                    <TableHead className="hidden md:table-cell text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Academic Year</TableHead>
                    <TableHead className="text-center text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Assign</TableHead>
                    {(canEdit || canDelete) && <TableHead className="w-28 text-center text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Actions</TableHead>}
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
                        <TableCell className="font-semibold text-[#0D9488] dark:text-teal-300 py-3.5 tabular-nums">₹{s.amount.toLocaleString()}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm text-muted-foreground py-3.5">{s.academicYear}</TableCell>
                        <TableCell className="text-center py-3.5">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-7 px-3 rounded-full text-xs gap-1.5 hover:bg-[#E6F4F1] hover:text-[#0D9488] hover:border-[#0D9488]/30 disabled:opacity-50 disabled:cursor-not-allowed" 
                            onClick={() => onAssign(s)}
                            disabled={s.feeCategoryStatus === 'inactive'}
                            title={s.feeCategoryStatus === 'inactive' ? 'Cannot assign fees under inactive category' : 'Assign to students'}
                          >
                            <Users className="size-3.5" />
                            <span>Assign</span>
                          </Button>
                        </TableCell>
                        {(canEdit || canDelete) && (
                          <TableCell className="text-center py-3.5">
                            <div className="flex items-center justify-center gap-1">
                              {canEdit && <Button variant="ghost" size="icon" className="size-7 rounded-full text-[#0D9488] hover:bg-[#E6F4F1]/60" onClick={() => onEdit(s)}><Pencil className="size-3.5" /></Button>}
                              {canDelete && (
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="size-7 rounded-full text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"><Trash2 className="size-3.5" /></Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent className="rounded-3xl">
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Delete Fee Structure</AlertDialogTitle>
                                      <AlertDialogDescription>Delete the {s.feeCategoryName} structure for {s.className}? This cannot be undone.</AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => onDelete(s.id)} disabled={deleting} className="rounded-full bg-red-600 hover:bg-red-700">{deleting ? 'Deleting...' : 'Delete'}</AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              )}
                            </div>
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
    </Card>
  );
}
