"use client";

import { useUrlSearch } from "@/hooks/use-url-search";
import { FeeActions } from "../FeeSectionTabs";
import { HighlightText } from "@/components/shared/highlight-text";
import { useMemo, useReducer, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Search, Plus, Tag, CheckCircle2, Ban, Pencil, Trash2, MoreVertical } from 'lucide-react';
import { toast } from "sonner";
import { undoableDelete } from '@/lib/undo-delete';
import { useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useFeeCategories, useCreateFeeCategory } from '@/features/fees/hooks/use-fees';
import { frequencyConfig } from '../config';
import type { FeeCategory } from '../types';

interface FeeCategoriesTabProps {
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

type State = {
  addOpen: boolean;
  addForm: { name: string; code: string; description: string; frequency: string };
  adding: boolean;
  editOpen: boolean;
  editItem: FeeCategory | null;
  editForm: { name: string; code: string; description: string; frequency: string };
  saving: boolean;
  deleting: boolean;
};

type Action =
  | { type: 'SET_ADD_OPEN'; payload: boolean }
  | { type: 'SET_ADD_FORM'; payload: Partial<State['addForm']> }
  | { type: 'SET_ADDING'; payload: boolean }
  | { type: 'OPEN_EDIT'; payload: FeeCategory }
  | { type: 'SET_EDIT_OPEN'; payload: boolean }
  | { type: 'SET_EDIT_FORM'; payload: Partial<State['editForm']> }
  | { type: 'SET_SAVING'; payload: boolean }
  | { type: 'SET_DELETING'; payload: boolean }
  | { type: 'RESET_ADD_FORM' };

const initialAddForm = { name: '', code: '', description: '', frequency: 'yearly' };
const initialState: State = {
  addOpen: false,
  addForm: { ...initialAddForm },
  adding: false,
  editOpen: false,
  editItem: null,
  editForm: { name: '', code: '', description: '', frequency: '' },
  saving: false,
  deleting: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_ADD_OPEN':
      return { ...state, addOpen: action.payload };
    case 'SET_ADD_FORM':
      return { ...state, addForm: { ...state.addForm, ...action.payload } };
    case 'SET_ADDING':
      return { ...state, adding: action.payload };
    case 'OPEN_EDIT':
      return {
        ...state,
        editOpen: true,
        editItem: action.payload,
        editForm: {
          name: action.payload.name,
          code: action.payload.code,
          description: action.payload.description || '',
          frequency: action.payload.frequency,
        },
      };
    case 'SET_EDIT_OPEN':
      return { ...state, editOpen: action.payload, editItem: action.payload ? state.editItem : null };
    case 'SET_EDIT_FORM':
      return { ...state, editForm: { ...state.editForm, ...action.payload } };
    case 'SET_SAVING':
      return { ...state, saving: action.payload };
    case 'SET_DELETING':
      return { ...state, deleting: action.payload };
    case 'RESET_ADD_FORM':
      return { ...state, addForm: { ...initialAddForm } };
    default:
      return state;
  }
}

export function FeeCategoriesTab({ canCreate, canEdit, canDelete }: FeeCategoriesTabProps) {
  const [search, setSearch] = useUrlSearch();
  const { data: categories = [], isLoading: loading } = useFeeCategories();
  const queryClient = useQueryClient();
  const createCategory = useCreateFeeCategory();

  const [state, dispatch] = useReducer(reducer, initialState);
  const [deleteTarget, setDeleteTarget] = useState<FeeCategory | null>(null);
  const {
    addOpen,
    addForm,
    adding,
    editOpen,
    editItem,
    editForm,
    saving,
    deleting,
  } = state;

  const filtered = useMemo(() => {
    if (!search) return categories;
    const q = search.toLowerCase();
    return categories.filter(c => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q));
  }, [categories, search]);

  const handleAdd = async () => {
    if (!addForm.name || !addForm.code) { toast.error('Name and code are required'); return; }
    dispatch({ type: 'SET_ADDING', payload: true });
    try {
      await createCategory.mutateAsync(addForm);
      dispatch({ type: 'SET_ADD_OPEN', payload: false });
      dispatch({ type: 'RESET_ADD_FORM' });
    } catch { /* handled by mutation */ }
    dispatch({ type: 'SET_ADDING', payload: false });
  };

  const handleEdit = (cat: FeeCategory) => {
    dispatch({ type: 'OPEN_EDIT', payload: cat });
  };

  const handleEditSave = async () => {
    if (!editItem) return;
    dispatch({ type: 'SET_SAVING', payload: true });
    try {
      const res = await apiFetch('/api/fee-categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editItem.id, ...editForm, code: editForm.code.toUpperCase() }),
      });
      if (res.ok) {
        toast.success('Category updated!');
        queryClient.invalidateQueries({ queryKey: ['fee-categories'] });
        dispatch({ type: 'SET_EDIT_OPEN', payload: false });
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || 'Failed to update');
      }
    } catch { toast.error('Error updating'); }
    dispatch({ type: 'SET_SAVING', payload: false });
  };

  const toggleStatus = async (cat: FeeCategory) => {
    try {
      const newStatus = cat.status === 'active' ? 'inactive' : 'active';
      const res = await apiFetch('/api/fee-categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: cat.id, status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Category ${newStatus === 'active' ? 'activated' : 'deactivated'}`);
        queryClient.invalidateQueries({ queryKey: ['fee-categories'] });
      }
    } catch { toast.error('Error updating status'); }
  };

  const handleDelete = (id: string) => {
    undoableDelete({
      queryClient,
      queryKey: ['fee-categories'],
      id,
      message: 'Category deleted!',
      restoreMessage: 'Category restored',
      errorMessage: 'Failed to delete category',
      onCommit: async () => {
        const res = await apiFetch(`/api/fee-categories?id=${id}`, { method: 'DELETE' });
        return res.ok;
      },
    });
  };

  return (
    <div className="space-y-4">
      <FeeActions
        right={
          canCreate ? (
            <Button
              className="h-9 px-4 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold shadow-2xs gap-1.5 cursor-pointer"
              onClick={() => dispatch({ type: 'SET_ADD_OPEN', payload: true })}
            >
              <Plus className="size-3.5" />
              <span>Add Fee</span>
            </Button>
          ) : undefined
        }
      />

      <div className="flex items-center gap-2 w-full sm:max-w-sm">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search categories..."
            className="pl-9.5 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-xs sm:text-sm shadow-2xs"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {canCreate && (
          <Button
            className="sm:hidden h-9 px-3.5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold shadow-2xs gap-1 shrink-0 cursor-pointer"
            onClick={() => dispatch({ type: 'SET_ADD_OPEN', payload: true })}
          >
            <Plus className="size-3.5" />
            <span>Add</span>
          </Button>
        )}
      </div>

      <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs overflow-hidden py-0 gap-0">
        <CardHeader className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-zinc-800 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm sm:text-base font-semibold">Fee Categories</CardTitle>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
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
                    <Tag className="size-10 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No categories found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {filtered.map(cat => {
                      const freq = frequencyConfig[cat.frequency] || frequencyConfig.yearly;
                      return (
                        <div key={cat.id} className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2.5 shadow-2xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-semibold text-sm text-foreground truncate">
                                <HighlightText text={cat.name} query={search} />
                              </p>
                              {cat.description && <p className="text-xs text-muted-foreground truncate mt-0.5">{cat.description}</p>}
                            </div>
                            <Badge variant="outline" className={`rounded-full text-[10px] font-semibold border-0 shrink-0 ${cat.status === 'active' ? 'bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300' : 'bg-muted text-muted-foreground'}`}>
                              {cat.status}
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-zinc-800/80">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Badge variant="outline" className="rounded-full text-[10px]">
                                <HighlightText text={cat.code} query={search} />
                              </Badge>
                              <Badge variant="outline" className={`rounded-full text-[10px] border-0 ${freq.bg}`}>{freq.label}</Badge>
                              <span className="text-[11px] text-muted-foreground">{cat.feesCount} fees</span>
                            </div>
                            {(canEdit || canDelete) && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <button
                                    type="button"
                                    aria-label={`Actions for ${cat.name}`}
                                    className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                                  >
                                    <MoreVertical className="size-4" />
                                  </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-44 rounded-2xl border-slate-200/90 dark:border-zinc-800 p-1.5 shadow-lg">
                                  {canEdit && (
                                    <>
                                      <DropdownMenuItem
                                        onClick={() => handleEdit(cat)}
                                        className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                                      >
                                        <Pencil className="size-4 text-brand dark:text-blue-400" />
                                        Edit Category
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        onClick={() => toggleStatus(cat)}
                                        className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                                      >
                                        {cat.status === 'active' ? (
                                          <>
                                            <Ban className="size-4 text-amber-500" />
                                            Deactivate
                                          </>
                                        ) : (
                                          <>
                                            <CheckCircle2 className="size-4 text-emerald-500" />
                                            Activate
                                          </>
                                        )}
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                  {canEdit && canDelete && <DropdownMenuSeparator className="my-1" />}
                                  {canDelete && (
                                    <DropdownMenuItem
                                      disabled={deleting}
                                      onClick={() => setDeleteTarget(cat)}
                                      className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium text-rose-600 focus:text-rose-600 dark:text-rose-400 dark:focus:text-rose-400 cursor-pointer"
                                    >
                                      <Trash2 className="size-4" />
                                      Delete Category
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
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
                <TableHeader className="bg-transparent">
                  <TableRow className="border-slate-100 dark:border-zinc-800 hover:bg-transparent">
                    <TableHead className="h-12 pl-5 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Name</TableHead>
                    <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Code</TableHead>
                    <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Frequency</TableHead>
                    <TableHead className="h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Status</TableHead>
                    <TableHead className="hidden md:table-cell h-12 text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Fees Count</TableHead>
                    {(canEdit || canDelete) && <TableHead className="h-12 pr-5 w-20 text-right text-[11px] uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                        <Tag className="size-10 mx-auto mb-2 opacity-30" /><p>No categories found</p>
                      </TableCell>
                    </TableRow>
                  ) : filtered.map(cat => {
                    const freq = frequencyConfig[cat.frequency] || frequencyConfig.yearly;
                    return (
                      <TableRow key={cat.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                        <TableCell className="pl-5 py-3.5">
                          <div className="font-medium text-sm">
                            <HighlightText text={cat.name} query={search} />
                          </div>
                          {cat.description && <div className="text-xs text-muted-foreground truncate max-w-48">{cat.description}</div>}
                        </TableCell>
                        <TableCell className="py-3.5">
                          <Badge variant="outline" className="rounded-full">
                            <HighlightText text={cat.code} query={search} />
                          </Badge>
                        </TableCell>
                        <TableCell className="py-3.5">
                          <Badge variant="outline" className={`${freq.bg} rounded-full border-0 font-medium`}>{freq.label}</Badge>
                        </TableCell>
                        <TableCell className="py-3.5">
                          <Badge variant="outline" className={`rounded-full border-0 ${cat.status === 'active' ? 'bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300' : 'bg-muted text-muted-foreground'}`}>
                            {cat.status === 'active' ? <CheckCircle2 className="size-3 mr-1" /> : <Ban className="size-3 mr-1" />}
                            {cat.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-sm py-3.5">{cat.feesCount}</TableCell>
                        {(canEdit || canDelete) && (
                          <TableCell className="pr-5 text-right py-3.5">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={`Actions for ${cat.name}`}
                                  className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                                >
                                  <MoreVertical className="size-4" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-44 rounded-2xl border-slate-200/90 dark:border-zinc-800 p-1.5 shadow-lg">
                                {canEdit && (
                                  <>
                                    <DropdownMenuItem
                                      onClick={() => handleEdit(cat)}
                                      className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                                    >
                                      <Pencil className="size-4 text-brand dark:text-blue-400" />
                                      Edit Category
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => toggleStatus(cat)}
                                      className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer"
                                    >
                                      {cat.status === 'active' ? (
                                        <>
                                          <Ban className="size-4 text-amber-500" />
                                          Deactivate
                                        </>
                                      ) : (
                                        <>
                                          <CheckCircle2 className="size-4 text-emerald-500" />
                                          Activate
                                        </>
                                      )}
                                    </DropdownMenuItem>
                                  </>
                                )}
                                {canEdit && canDelete && <DropdownMenuSeparator className="my-1" />}
                                {canDelete && (
                                  <DropdownMenuItem
                                    disabled={deleting}
                                    onClick={() => setDeleteTarget(cat)}
                                    className="rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium text-rose-600 focus:text-rose-600 dark:text-rose-400 dark:focus:text-rose-400 cursor-pointer"
                                  >
                                    <Trash2 className="size-4" />
                                    Delete Category
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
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

      {/* Add Category Dialog */}
      <Dialog open={addOpen} onOpenChange={(o) => dispatch({ type: 'SET_ADD_OPEN', payload: o })}>
        <DialogContent className="sm:max-w-md rounded-3xl p-5 sm:p-6 gap-4">
          <DialogHeader className="text-left space-y-1">
            <DialogTitle className="text-base font-bold">Add Fee Category</DialogTitle>
            <DialogDescription className="text-xs">Create a new fee category</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3.5 py-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Name *</Label>
                <Input className="h-10 rounded-full px-4 text-sm" value={addForm.name} onChange={e => dispatch({ type: 'SET_ADD_FORM', payload: { name: e.target.value } })} placeholder="Tuition Fee" />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Code *</Label>
                <Input className="h-10 rounded-full px-4 text-sm uppercase" value={addForm.code} onChange={e => dispatch({ type: 'SET_ADD_FORM', payload: { code: e.target.value } })} placeholder="TUITION" />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Description</Label>
              <Input className="h-10 rounded-full px-4 text-sm" value={addForm.description} onChange={e => dispatch({ type: 'SET_ADD_FORM', payload: { description: e.target.value } })} placeholder="Optional description" />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Frequency *</Label>
              <Select value={addForm.frequency} onValueChange={v => dispatch({ type: 'SET_ADD_FORM', payload: { frequency: v } })}>
                <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm"><SelectValue /></SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="monthly" className="rounded-xl text-xs sm:text-sm">Monthly</SelectItem>
                  <SelectItem value="quarterly" className="rounded-xl text-xs sm:text-sm">Quarterly</SelectItem>
                  <SelectItem value="yearly" className="rounded-xl text-xs sm:text-sm">Yearly</SelectItem>
                  <SelectItem value="one_time" className="rounded-xl text-xs sm:text-sm">One Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-1">
            <Button variant="outline" className="h-9.5 rounded-full text-xs font-semibold cursor-pointer" onClick={() => dispatch({ type: 'SET_ADD_OPEN', payload: false })}>Cancel</Button>
            <Button className="h-9.5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer" onClick={handleAdd} disabled={adding || !addForm.name || !addForm.code}>{adding ? 'Adding...' : 'Add Category'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Category Dialog */}
      <Dialog open={editOpen} onOpenChange={(o) => dispatch({ type: 'SET_EDIT_OPEN', payload: o })}>
        <DialogContent className="sm:max-w-md rounded-3xl p-5 sm:p-6 gap-4">
          <DialogHeader className="text-left space-y-1">
            <DialogTitle className="text-base font-bold">Edit Category</DialogTitle>
            <DialogDescription className="text-xs">Update &quot;{editItem?.name}&quot;</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3.5 py-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Name</Label>
                <Input className="h-10 rounded-full px-4 text-sm" value={editForm.name} onChange={e => dispatch({ type: 'SET_EDIT_FORM', payload: { name: e.target.value } })} />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs font-semibold">Code</Label>
                <Input className="h-10 rounded-full px-4 text-sm uppercase" value={editForm.code} onChange={e => dispatch({ type: 'SET_EDIT_FORM', payload: { code: e.target.value } })} />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Description</Label>
              <Input className="h-10 rounded-full px-4 text-sm" value={editForm.description} onChange={e => dispatch({ type: 'SET_EDIT_FORM', payload: { description: e.target.value } })} />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs font-semibold">Frequency</Label>
              <Select value={editForm.frequency} onValueChange={v => dispatch({ type: 'SET_EDIT_FORM', payload: { frequency: v } })}>
                <SelectTrigger className="w-full h-10 rounded-full px-4 text-xs sm:text-sm"><SelectValue /></SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="monthly" className="rounded-xl text-xs sm:text-sm">Monthly</SelectItem>
                  <SelectItem value="quarterly" className="rounded-xl text-xs sm:text-sm">Quarterly</SelectItem>
                  <SelectItem value="yearly" className="rounded-xl text-xs sm:text-sm">Yearly</SelectItem>
                  <SelectItem value="one_time" className="rounded-xl text-xs sm:text-sm">One Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-1">
            <Button variant="outline" className="h-9.5 rounded-full text-xs font-semibold cursor-pointer" onClick={() => dispatch({ type: 'SET_EDIT_OPEN', payload: false })}>Cancel</Button>
            <Button className="h-9.5 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold cursor-pointer" onClick={handleEditSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Category Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category</AlertDialogTitle>
            <AlertDialogDescription>
              Delete &quot;{deleteTarget?.name}&quot;? This will also remove associated structures.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) handleDelete(deleteTarget.id);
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
    </div>
  );
}

