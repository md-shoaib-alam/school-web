"use client";

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Percent, DollarSign, Plus, ThumbsUp, Ban, Trash2 } from 'lucide-react';
import { toast } from "sonner";
import { undoableDelete } from '@/lib/undo-delete';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch, fetchAllStudents } from '@/lib/api';
import { useFeeConcessions, useCreateFeeConcession, useFeeCategories } from '@/features/fees/hooks/use-fees';
import { FeeActions } from "../FeeSectionTabs";
import { concessionStatusConfig } from '../config';
import type { FeeConcession, FeeCategory, StudentOption, ClassOption } from '../types';

interface ConcessionsTabProps {
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export function ConcessionsTab({ canCreate, canEdit, canDelete }: ConcessionsTabProps) {
  const { data: concessions = [], isLoading: loadingConcessions } = useFeeConcessions();
  const { data: categories = [] } = useFeeCategories();
  const queryClient = useQueryClient();
  const createConcession = useCreateFeeConcession();

  const { data: studentsData } = useQuery({
    queryKey: ['students-min'],
    queryFn: () => fetchAllStudents()
  });

  const students = useMemo(() => {
    const raw = Array.isArray(studentsData) ? studentsData : [];
    return raw.map((s: any) => ({
      id: s.id,
      name: s.name,
      className: s.className,
      classId: s.classId,
      rollNumber: s.rollNumber,
      phone: s.phone || ''
    }));
  }, [studentsData]);

  const { data: classesData } = useQuery({
    queryKey: ['classes-min'],
    queryFn: async () => {
      const res = await apiFetch('/api/classes?mode=min');
      return res.json();
    }
  });

  const classes = useMemo(() => {
    return Array.isArray(classesData) ? classesData : classesData?.items || [];
  }, [classesData]);

  const loading = loadingConcessions;

  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');

  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ classId: '', studentId: '', concessionType: 'percentage', amount: '', reason: '', feeCategoryId: '', validFrom: '', validUntil: '' });
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    return concessions.filter(c => {
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      const matchType = typeFilter === 'all' || c.concessionType === typeFilter;
      const selectedClass = classes.find(cl => cl.id === classFilter);
      const matchClass = classFilter === 'all' || 
        (selectedClass && c.studentClass === `${selectedClass.name}-${selectedClass.section}`) || 
        c.studentClass === classFilter;
      return matchStatus && matchType && matchClass;
    });
  }, [concessions, statusFilter, typeFilter, classFilter, classes]);

  const activeConcessions = concessions.filter(c => c.status === 'active');
  const totalConcessionAmount = activeConcessions.filter(c => c.concessionType === "fixed").reduce((sum, c) => sum + c.amount, 0);

  const handleAdd = async () => {
    if (!addForm.studentId || !addForm.concessionType) { toast.error('Student and concession type are required'); return; }
    setAdding(true);
    try {
      const { feeCategoryId, validFrom, validUntil, ...rest } = addForm;
      await createConcession.mutateAsync({
        ...rest,
        amount: Number(addForm.amount) || 0,
        feeCategoryId: feeCategoryId || null,
        validFrom: validFrom || null,
        validUntil: validUntil || null,
      });
      setAddOpen(false);
      setAddForm({ classId: '', studentId: '', concessionType: 'percentage', amount: '', reason: '', feeCategoryId: '', validFrom: '', validUntil: '' });
    } catch { /* handled by mutation */ }
    setAdding(false);
  };

  const handleAction = async (id: string, action: 'active' | 'revoked') => {
    try {
      const res = await apiFetch('/api/fee-concessions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: action }),
      });
      if (!res.ok) throw Error("Concession update failed");
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["fees"] });
        toast.success(action === 'active' ? 'Concession approved!' : 'Concession revoked!');
        queryClient.invalidateQueries({ queryKey: ['fee-concessions'] });
      }
    } catch { toast.error('Error updating concession'); }
  };

  const handleDelete = (id: string) => {
    undoableDelete({
      queryClient,
      queryKey: ['fee-concessions'],
      id,
      message: 'Concession deleted!',
      restoreMessage: 'Concession restored',
      errorMessage: 'Failed to delete concession',
      onCommit: async () => {
        const res = await apiFetch(`/api/fee-concessions?id=${id}`, { method: 'DELETE' });
        if (res.ok) queryClient.invalidateQueries({ queryKey: ["fees"] });
        return res.ok;
      },
    });
  };

  return (
    <div className="space-y-4">
      <FeeActions
        right={
          canCreate ? (
            <Button className="h-9 px-3.5 sm:px-4 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold shadow-2xs gap-1.5" onClick={() => setAddOpen(true)}>
              <Plus className="size-3.5" />
              <span className="sm:hidden">Add</span>
              <span className="hidden sm:inline">Add Concession</span>
            </Button>
          ) : undefined
        }
      />


      {/* Summary */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
        <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs py-0 gap-0">
          <CardContent className="p-3.5 sm:p-4 flex items-center gap-3">
            <div className="size-9 sm:size-11 rounded-full flex items-center justify-center bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0"><Percent className="size-4 sm:size-5" /></div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs text-muted-foreground truncate">Active Concessions</p>
              <p className="text-lg sm:text-2xl font-bold tabular-nums">{activeConcessions.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs py-0 gap-0">
          <CardContent className="p-3.5 sm:p-4 flex items-center gap-3">
            <div className="size-9 sm:size-11 rounded-full flex items-center justify-center bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 shrink-0"><DollarSign className="size-4 sm:size-5" /></div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs text-muted-foreground truncate">Fixed concessions</p>
              <p className="text-lg sm:text-2xl font-bold tabular-nums">₹{totalConcessionAmount.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 sm:flex sm:flex-row gap-2 sm:gap-2.5 items-center">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent className="rounded-2xl">
            <SelectItem value="all" className="rounded-xl text-xs">All Status</SelectItem>
            <SelectItem value="active" className="rounded-xl text-xs">Active</SelectItem>
            <SelectItem value="expired" className="rounded-xl text-xs">Expired</SelectItem>
            <SelectItem value="revoked" className="rounded-xl text-xs">Revoked</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-40 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent className="rounded-2xl">
            <SelectItem value="all" className="rounded-xl text-xs">All Types</SelectItem>
            <SelectItem value="percentage" className="rounded-xl text-xs">Percentage</SelectItem>
            <SelectItem value="fixed" className="rounded-xl text-xs">Fixed</SelectItem>
            <SelectItem value="full_waiver" className="rounded-xl text-xs">Full Waiver</SelectItem>
          </SelectContent>
        </Select>
        <Select value={classFilter} onValueChange={v => { setClassFilter(v); }}>
          <SelectTrigger className="col-span-2 sm:col-span-1 w-full sm:w-40 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs"><SelectValue placeholder="Class" /></SelectTrigger>
          <SelectContent className="rounded-2xl">
            <SelectItem value="all" className="rounded-xl text-xs">All Classes</SelectItem>
            {classes.map(c => <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs">{c.name}-{c.section}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden py-0 gap-0">
        <CardHeader className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-zinc-800 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm sm:text-base font-semibold">Fee Concessions</CardTitle>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
            {filtered.length}
          </span>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4 sm:p-6 space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}</div>
          ) : (
            <>
              {/* Mobile 1-per-row Card Grid */}
              <div className="sm:hidden p-2.5 bg-slate-50/40 dark:bg-zinc-950/30">
                {filtered.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Percent className="size-10 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No concessions found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {filtered.map(c => {
                      const statusCfg = concessionStatusConfig[c.status] || concessionStatusConfig.active;
                      const amtText = c.concessionType === 'percentage' ? `${c.amount}%` : c.concessionType === 'full_waiver' ? 'Full Waiver' : `₹${c.amount.toLocaleString()}`;
                      return (
                        <div key={c.id} className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2.5 shadow-2xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-semibold text-sm text-foreground truncate">{c.studentName}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{c.studentClass}</p>
                            </div>
                            <Badge variant="outline" className={`${statusCfg.bg} rounded-full border-0 capitalize text-[10px] font-semibold shrink-0`}>
                              {c.status}
                            </Badge>
                          </div>
                          {c.reason && <p className="text-xs text-muted-foreground line-clamp-1">{c.reason}</p>}
                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Badge variant="outline" className="rounded-full text-[10px] capitalize">{c.concessionType.replace('_', ' ')}</Badge>
                              <span className="text-xs font-bold text-[#0D9488]">{amtText}</span>
                            </div>
                            {(canEdit || canDelete) && (
                              <div className="flex items-center gap-1 shrink-0">
                                {canEdit && c.status !== 'active' && (
                                  <Button variant="outline" size="icon" className="size-7 rounded-full text-[#0D9488] border-[#0D9488]/30" onClick={() => handleAction(c.id, 'active')} title="Approve"><ThumbsUp className="size-3" /></Button>
                                )}
                                {canEdit && c.status === 'active' && (
                                  <Button variant="outline" size="icon" className="size-7 rounded-full text-amber-600 border-amber-200" onClick={() => handleAction(c.id, 'revoked')} title="Revoke"><Ban className="size-3" /></Button>
                                )}
                                {canDelete && (
                                  <Button variant="outline" size="icon" className="size-7 rounded-full text-red-500 border-red-200" onClick={() => handleDelete(c.id)} disabled={deleting}><Trash2 className="size-3" /></Button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Desktop Table */}
              <div className="hidden sm:block overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/80 dark:bg-zinc-800/40">
                  <TableRow>
                    <TableHead className="pl-5 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Student</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Type</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Amount</TableHead>
                    <TableHead className="hidden md:table-cell text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Reason</TableHead>
                    <TableHead className="hidden lg:table-cell text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Valid Until</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Status</TableHead>
                    {(canEdit || canDelete) && <TableHead className="w-28 text-center text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                        <Percent className="size-10 mx-auto mb-2 opacity-30" /><p>No concessions found</p>
                      </TableCell>
                    </TableRow>
                  ) : filtered.map(c => {
                    const statusCfg = concessionStatusConfig[c.status] || concessionStatusConfig.active;
                    return (
                      <TableRow key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                        <TableCell className="pl-5 py-3.5">
                          <div>
                            <span className="font-medium text-sm">{c.studentName}</span>
                            <span className="text-xs text-muted-foreground ml-1">({c.studentClass})</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-3.5">
                          <Badge variant="outline" className="rounded-full capitalize">{c.concessionType.replace('_', ' ')}</Badge>
                        </TableCell>
                        <TableCell className="font-semibold py-3.5">{c.concessionType === 'percentage' ? `${c.amount}%` : c.concessionType === 'full_waiver' ? 'Full' : `₹${c.amount.toLocaleString()}`}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm text-muted-foreground truncate max-w-32 py-3.5">{c.reason || '–'}</TableCell>
                        <TableCell className="hidden lg:table-cell text-sm text-muted-foreground py-3.5">{c.validUntil || '–'}</TableCell>
                        <TableCell className="py-3.5">
                          <Badge variant="outline" className={`${statusCfg.bg} rounded-full border-0 capitalize`}>{c.status}</Badge>
                        </TableCell>
                        {(canEdit || canDelete) && (
                          <TableCell className="text-center py-3.5">
                            <div className="flex items-center justify-center gap-1">
                              {canEdit && c.status !== 'active' && (
                                <Button variant="ghost" size="icon" className="size-7 rounded-full text-[#0D9488] hover:bg-[#E6F4F1]/60" onClick={() => handleAction(c.id, 'active')} title="Approve"><ThumbsUp className="size-3.5" /></Button>
                              )}
                              {canEdit && c.status === 'active' && (
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="size-7 rounded-full text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/30" title="Revoke"><Ban className="size-3.5" /></Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent className="rounded-3xl">
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Revoke Concession</AlertDialogTitle>
                                      <AlertDialogDescription>Are you sure you want to revoke this concession for {c.studentName}? This will reset the concession discount on pending fees.</AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleAction(c.id, 'revoked')} className="rounded-full bg-amber-600 hover:bg-amber-700 text-white">Revoke</AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              )}
                              {canDelete && (
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="size-7 rounded-full text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"><Trash2 className="size-3.5" /></Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent className="rounded-3xl">
                                    <AlertDialogHeader><AlertDialogTitle>Delete Concession</AlertDialogTitle><AlertDialogDescription>Delete concession for {c.studentName}?</AlertDialogDescription></AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDelete(c.id)} disabled={deleting} className="rounded-full bg-red-600 hover:bg-red-700">{deleting ? 'Deleting...' : 'Delete'}</AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              )}
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Add Concession Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-lg rounded-3xl p-5 sm:p-6 gap-4">
          <DialogHeader className="text-left space-y-1">
            <DialogTitle className="text-base font-bold">Add Concession</DialogTitle>
            <DialogDescription className="text-xs">Grant fee concession to a student</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3.5 py-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Class *</Label>
                <Select value={addForm.classId} onValueChange={v => setAddForm(p => ({ ...p, classId: v, studentId: '' }))}>
                  <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {(Array.isArray(classes) ? classes : []).map(c => (
                      <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs sm:text-sm">
                        {c.name}-{c.section}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Student *</Label>
                <Select value={addForm.studentId} onValueChange={v => setAddForm(p => ({ ...p, studentId: v }))} disabled={!addForm.classId}>
                  <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm">
                    <SelectValue placeholder={addForm.classId ? 'Select student' : 'Select class first'} />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {(Array.isArray(students) ? students : [])
                      .filter(s => !addForm.classId || s.classId === addForm.classId)
                      .map(s => (
                        <SelectItem key={s.id} value={s.id} className="rounded-xl text-xs sm:text-sm">
                          {s.name} ({s.className})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Type *</Label>
                <Select value={addForm.concessionType} onValueChange={v => setAddForm(p => ({ ...p, concessionType: v }))}>
                  <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="percentage" className="rounded-xl text-xs sm:text-sm">Percentage</SelectItem>
                    <SelectItem value="fixed" className="rounded-xl text-xs sm:text-sm">Fixed Amount</SelectItem>
                    <SelectItem value="full_waiver" className="rounded-xl text-xs sm:text-sm">Full Waiver</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Amount</Label>
                <Input
                  type="number"
                  min={0}
                  max={addForm.concessionType === 'percentage' ? 100 : undefined}
                  value={addForm.amount}
                  onChange={e => {
                    const val = e.target.value;
                    if (val !== '' && addForm.concessionType === 'percentage') {
                      const num = Number(val);
                      if (!isNaN(num) && num > 100) {
                        setAddForm(p => ({ ...p, amount: '100' }));
                        return;
                      }
                      if (!isNaN(num) && num < 0) {
                        setAddForm(p => ({ ...p, amount: '0' }));
                        return;
                      }
                    }
                    setAddForm(p => ({ ...p, amount: val }));
                  }}
                  placeholder={addForm.concessionType === 'percentage' ? 'e.g. 50 (max 100)' : 'e.g. 1000'}
                  className="h-10 rounded-full px-4 text-xs sm:text-sm"
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Fee Category (optional)</Label>
              <Select value={addForm.feeCategoryId} onValueChange={v => setAddForm(p => ({ ...p, feeCategoryId: v }))}>
                <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {categories.filter(c => c.status === 'active').map(c => (
                    <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs sm:text-sm">
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Valid From</Label>
                <Input
                  type="date"
                  value={addForm.validFrom}
                  onChange={e => setAddForm(p => ({ ...p, validFrom: e.target.value }))}
                  className="h-10 rounded-full px-4 text-xs sm:text-sm"
                />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Valid Until</Label>
                <Input
                  type="date"
                  value={addForm.validUntil}
                  onChange={e => setAddForm(p => ({ ...p, validUntil: e.target.value }))}
                  className="h-10 rounded-full px-4 text-xs sm:text-sm"
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Reason</Label>
              <Input
                value={addForm.reason}
                onChange={e => setAddForm(p => ({ ...p, reason: e.target.value }))}
                placeholder="Reason for concession"
                className="h-10 rounded-full px-4 text-xs sm:text-sm"
              />
            </div>
          </div>
          <DialogFooter className="flex-row gap-2 sm:justify-end pt-1">
            <Button
              variant="outline"
              onClick={() => setAddOpen(false)}
              className="flex-1 sm:flex-none h-10 rounded-full px-5 text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              className="flex-1 sm:flex-none h-10 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white px-5 text-xs font-semibold"
              onClick={handleAdd}
              disabled={adding || !addForm.studentId}
            >
              {adding ? 'Adding...' : 'Add Concession'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
