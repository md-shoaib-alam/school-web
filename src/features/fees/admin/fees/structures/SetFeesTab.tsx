"use client";

import { FeeActions } from "../FeeSectionTabs";
import { useReducer, useEffect, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Tag, Layers, CircleDollarSign, Plus } from 'lucide-react';
import { toast } from "sonner";
import { undoableDelete } from '@/lib/undo-delete';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useFeeCategories, useFeeStructures, useCreateFeeStructure, useFeeAssignment } from '@/features/fees/hooks/use-fees';
import { useAcademicYears } from '@/features/academics/hooks/use-academic-years';
import { useDebounce } from '@/hooks/use-debounce';
import type { FeeStructure, FeeCategory, ClassOption } from '../types';

// Sub-components
import { FeeStructuresTable } from './FeeStructuresTable';
import { AddFeeStructureDialog } from './AddFeeStructureDialog';
import { EditFeeStructureDialog } from './EditFeeStructureDialog';
import { AssignFeesDialog } from './AssignFeesDialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

interface SetFeesTabProps {
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

type State = {
  yearFilter: string;
  catFilter: string;
  addOpen: boolean;
  addForm: { feeCategoryId: string; classId: string; amount: string; academicYear: string };
  adding: boolean;
  editOpen: boolean;
  editItem: FeeStructure | null;
  editAmount: string;
  saving: boolean;
  deleting: boolean;
  assignOpen: boolean;
  assignStruct: FeeStructure | null;
  assignSaving: boolean;
  selectedStudents: Set<string>;
  searchStudent: string;
};

type Action =
  | { type: 'SET_YEAR_FILTER'; payload: string }
  | { type: 'SET_CAT_FILTER'; payload: string }
  | { type: 'SET_ADD_OPEN'; payload: boolean }
  | { type: 'SET_ADD_FORM'; payload: Partial<State['addForm']> }
  | { type: 'SET_ADDING'; payload: boolean }
  | { type: 'OPEN_EDIT'; payload: FeeStructure }
  | { type: 'SET_EDIT_OPEN'; payload: boolean }
  | { type: 'SET_EDIT_AMOUNT'; payload: string }
  | { type: 'SET_SAVING'; payload: boolean }
  | { type: 'SET_DELETING'; payload: boolean }
  | { type: 'OPEN_ASSIGN'; payload: FeeStructure }
  | { type: 'SET_ASSIGN_OPEN'; payload: boolean }
  | { type: 'SET_ASSIGN_SAVING'; payload: boolean }
  | { type: 'SET_SELECTED_STUDENTS'; payload: Set<string> | ((prev: Set<string>) => Set<string>) }
  | { type: 'SET_SEARCH_STUDENT'; payload: string }
  | { type: 'RESET_ADD_FORM' };

const getDefaultAcademicYear = () => {
  const year = new Date().getFullYear();
  const month = new Date().getMonth();
  return month < 3 ? `${year - 1}-${year}` : `${year}-${year + 1}`;
};

const initialState: State = {
  yearFilter: '',
  catFilter: 'all',
  addOpen: false,
  addForm: { feeCategoryId: '', classId: '', amount: '', academicYear: "" },
  adding: false,
  editOpen: false,
  editItem: null,
  editAmount: '',
  saving: false,
  deleting: false,
  assignOpen: false,
  assignStruct: null,
  assignSaving: false,
  selectedStudents: new Set(),
  searchStudent: '',
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_YEAR_FILTER': return { ...state, yearFilter: action.payload };
    case 'SET_CAT_FILTER': return { ...state, catFilter: action.payload };
    case 'SET_ADD_OPEN': return { ...state, addOpen: action.payload };
    case 'SET_ADD_FORM': return { ...state, addForm: { ...state.addForm, ...action.payload } };
    case 'SET_ADDING': return { ...state, adding: action.payload };
    case 'OPEN_EDIT': return { ...state, editItem: action.payload, editAmount: String(action.payload.amount), editOpen: true };
    case 'SET_EDIT_OPEN': return { ...state, editOpen: action.payload };
    case 'SET_EDIT_AMOUNT': return { ...state, editAmount: action.payload };
    case 'SET_SAVING': return { ...state, saving: action.payload };
    case 'SET_DELETING': return { ...state, deleting: action.payload };
    case 'OPEN_ASSIGN': return { ...state, assignStruct: action.payload, assignOpen: true, selectedStudents: new Set(), searchStudent: '' };
    case 'SET_ASSIGN_OPEN': return { ...state, assignOpen: action.payload };
    case 'SET_ASSIGN_SAVING': return { ...state, assignSaving: action.payload };
    case 'SET_SELECTED_STUDENTS':
      return {
        ...state,
        selectedStudents: typeof action.payload === 'function' ? action.payload(state.selectedStudents) : action.payload
      };
    case 'SET_SEARCH_STUDENT': return { ...state, searchStudent: action.payload };
    case 'RESET_ADD_FORM': return { ...state, addForm: initialState.addForm, addOpen: false };
    default: return state;
  }
}

export function SetFeesTab({ canCreate, canEdit, canDelete }: SetFeesTabProps) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    catFilter, addOpen, adding, editOpen, editItem,
    editAmount, saving, deleting, assignOpen, assignStruct, assignSaving,
    selectedStudents, searchStudent
  } = state;

  const debouncedSearch = useDebounce(searchStudent, 300);

  const { academicYears: dbAcademicYears = [] } = useAcademicYears();
  const current = dbAcademicYears.find(y => y.isCurrent)?.name;
  const yearFilter = state.yearFilter || current || 'all';
  const addForm = { ...state.addForm, academicYear: state.addForm.academicYear || current || getDefaultAcademicYear() };

  const { data: structures = [], isLoading: loadingStructures } = useFeeStructures();
  const { data: categories = [], isLoading: loadingCategories } = useFeeCategories();
  const { data: minCategories = [] } = useFeeCategories('min');
  const { data: classes = [], isLoading: loadingClasses } = useQuery<ClassOption[]>({
    queryKey: ['classes', 'min'],
    queryFn: () => api.get('/classes?mode=min')
  });

  const loading = loadingStructures || loadingCategories || loadingClasses;

  const createStructure = useCreateFeeStructure();
  const queryClient = useQueryClient();

  const filterYears = useMemo(() => {
    const years = new Set(dbAcademicYears.map((y: any) => y.name));
    structures.forEach(s => years.add(s.academicYear));
    return ['all', ...Array.from(years).sort()];
  }, [dbAcademicYears, structures]);

  const filtered = useMemo(() => {
    return structures.filter(s => {
      const matchYear = yearFilter === 'all' || s.academicYear === yearFilter;
      const matchCat = catFilter === 'all' || s.feeCategoryId === catFilter;
      return matchYear && matchCat;
    });
  }, [structures, yearFilter, catFilter]);

  const totalRevenue = filtered.reduce((sum, s) => sum + s.amount, 0);

  const handleAdd = async () => {
    if (!addForm.feeCategoryId || !addForm.classId || !addForm.amount || !addForm.academicYear) {
      toast.error('All fields are required');
      return;
    }
    dispatch({ type: 'SET_ADDING', payload: true });
    try {
      await createStructure.mutateAsync({ ...addForm, amount: Number(addForm.amount) });
      dispatch({ type: 'RESET_ADD_FORM' });
    } catch { /* handled by mutation */ }
    dispatch({ type: 'SET_ADDING', payload: false });
  };

  const handleEdit = (s: FeeStructure) => {
    dispatch({ type: 'OPEN_EDIT', payload: s });
  };

  const handleEditSave = async () => {
    if (!editItem || !editAmount) return;
    dispatch({ type: 'SET_SAVING', payload: true });
    try {
      await api.put('/fee-structures', { id: editItem.id, amount: Number(editAmount) });
      toast.success('Fee structure updated!');
      queryClient.invalidateQueries({ queryKey: ['fee-structures'] });
      dispatch({ type: 'SET_EDIT_OPEN', payload: false });
    } catch { toast.error('Error updating'); }
    dispatch({ type: 'SET_SAVING', payload: false });
  };

  const handleDelete = (id: string) => {
    undoableDelete({
      queryClient,
      queryKey: ['fee-structures'],
      id,
      message: 'Fee structure deleted!',
      restoreMessage: 'Fee structure restored',
      errorMessage: 'Failed to delete fee structure',
      onCommit: async () => {
        await api.del(`/fee-structures?id=${id}`);
        return true;
      },
    });
  };

  // Assign to Students logic
  const { data: assignData, isLoading: assignLoading } = useFeeAssignment(
    assignStruct?.classId || '',
    assignStruct?.feeCategoryId || '',
    assignStruct?.academicYear || ''
  );

  const openAssignDialog = (s: FeeStructure) => {
    dispatch({ type: 'OPEN_ASSIGN', payload: s });
  };

  useEffect(() => {
    if (assignOpen && assignData?.students) {
      queueMicrotask(() => {
        const currentlyAssigned = assignData.students.filter((st: any) => st.isAssigned);
        if (currentlyAssigned.length > 0) {
          dispatch({
            type: 'SET_SELECTED_STUDENTS',
            payload: new Set<string>(currentlyAssigned.map((st: any) => st.id))
          });
        } else if (assignStruct?.feeCategoryCode === 'TRAN' || assignStruct?.feeCategoryName?.toLowerCase().includes('transport')) {
          const transportStudents = assignData.students.filter((st: any) => st.hasTransport);
          dispatch({
            type: 'SET_SELECTED_STUDENTS',
            payload: new Set<string>(transportStudents.map((st: any) => st.id))
          });
        } else {
          dispatch({
            type: 'SET_SELECTED_STUDENTS',
            payload: new Set<string>()
          });
        }
      });
    }
  }, [assignData, assignOpen, assignStruct]);

  const toggleStudent = (studentId: string) => {
    dispatch({
      type: 'SET_SELECTED_STUDENTS',
      payload: (prev) => {
        const next = new Set(prev);
        if (next.has(studentId)) next.delete(studentId);
        else next.add(studentId);
        return next;
      }
    });
  };

  const selectAll = () => {
    if (!assignData) return;
    const allSelected = assignData.students.every(student => student.isPaid || selectedStudents.has(student.id));
    const next = assignData.students.filter(student => !allSelected || student.isPaid);
    dispatch({ type: 'SET_SELECTED_STUDENTS', payload: new Set(next.map(student => student.id)) });
  };

  const selectTransport = () => {
    if (!assignData) return;
    const transportStudents = assignData.students.filter((s: any) => s.hasTransport && !s.isPaid);
    if (transportStudents.length === 0) { toast.info('No transport students in this class'); return; }
    dispatch({ type: 'SET_SELECTED_STUDENTS', payload: new Set(assignData.students.filter(s => s.hasTransport || s.isPaid).map(s => s.id)) });
  };

  const handleAssignSave = async () => {
    if (!assignStruct || !assignData) return;
    const currentlyAssigned = new Set(assignData.students.filter((s: any) => s.isAssigned).map((s: any) => s.id));
    const toAssign = [...selectedStudents].filter(id => !currentlyAssigned.has(id));
    const toRemove = assignData.students.filter(s => s.isAssigned && !s.isPaid && !selectedStudents.has(s.id)).map(s => s.id);
    
    if (toAssign.length === 0 && toRemove.length === 0) {
      toast.info('No changes');
      dispatch({ type: 'SET_ASSIGN_OPEN', payload: false });
      return;
    }

    dispatch({ type: 'SET_ASSIGN_SAVING', payload: true });
    try {
      const promises: Promise<any>[] = [];
      if (toAssign.length > 0) {
        promises.push(api.post('/fee-assign', {
          classId: assignStruct.classId,
          feeCategoryId: assignStruct.feeCategoryId,
          studentIds: toAssign,
          academicYear: assignStruct.academicYear,
          action: 'assign'
        }));
      }
      if (toRemove.length > 0) {
        promises.push(api.post('/fee-assign', {
          classId: assignStruct.classId,
          feeCategoryId: assignStruct.feeCategoryId,
          studentIds: toRemove,
          academicYear: assignStruct.academicYear,
          action: 'remove'
        }));
      }
      const results = await Promise.allSettled(promises);
      if (results.some(r => r.status === 'rejected')) {
        await queryClient.invalidateQueries({ queryKey: ['fee-assign'] });
        toast.error('Some changes failed. Check the refreshed assignments before retrying.');
        return;
      }
      toast.success('Assignment updated!');
      queryClient.invalidateQueries({ queryKey: ['fee-assign'] });
      dispatch({ type: 'SET_ASSIGN_OPEN', payload: false });
    } catch { toast.error('Error saving assignment'); }
    finally { dispatch({ type: 'SET_ASSIGN_SAVING', payload: false }); }
  };

  return (
    <div className="space-y-4">
      <FeeActions
        right={
          canCreate ? (
            <Button
              className="h-9 px-4 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold shadow-2xs gap-1.5 cursor-pointer"
              onClick={() => dispatch({ type: 'SET_ADD_OPEN', payload: true })}
            >
              <Plus className="size-3.5" />
              <span>Add Fee</span>
            </Button>
          ) : undefined
        }
      />

      {/* Summary Cards */}
      <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0 sm:grid sm:grid-cols-3 sm:gap-3.5">
        <Card className="shrink-0 min-w-[150px] sm:min-w-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs py-0 gap-0">
          <CardContent className="p-3.5 sm:p-4 flex items-center gap-3">
            <div className="size-9 sm:size-11 rounded-full flex items-center justify-center bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 shrink-0">
              <Tag className="size-4 sm:size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs text-muted-foreground truncate">Total Categories</p>
              <p className="text-lg sm:text-2xl font-bold tabular-nums">{categories.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shrink-0 min-w-[150px] sm:min-w-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs py-0 gap-0">
          <CardContent className="p-3.5 sm:p-4 flex items-center gap-3">
            <div className="size-9 sm:size-11 rounded-full flex items-center justify-center bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0">
              <Layers className="size-4 sm:size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs text-muted-foreground truncate">Total Structures</p>
              <p className="text-lg sm:text-2xl font-bold tabular-nums">{filtered.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shrink-0 min-w-[165px] sm:min-w-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs py-0 gap-0">
          <CardContent className="p-3.5 sm:p-4 flex items-center gap-3">
            <div className="size-9 sm:size-11 rounded-full flex items-center justify-center bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 shrink-0">
              <CircleDollarSign className="size-4 sm:size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs text-muted-foreground truncate">Revenue Expected</p>
              <p className="text-lg sm:text-2xl font-bold tabular-nums">₹{totalRevenue.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <Select value={yearFilter} onValueChange={(v) => dispatch({ type: 'SET_YEAR_FILTER', payload: v })}>
          <SelectTrigger className="flex-1 min-w-0 sm:flex-none sm:w-44 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs"><SelectValue placeholder="Academic Year" /></SelectTrigger>
          <SelectContent className="rounded-2xl">
            {filterYears.map(y => <SelectItem key={y} value={y} className="rounded-xl text-xs">{y === 'all' ? 'All Years' : y}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={catFilter} onValueChange={(v) => dispatch({ type: 'SET_CAT_FILTER', payload: v })}>
          <SelectTrigger className="flex-1 min-w-0 sm:flex-none sm:w-44 h-9 rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 px-3.5 text-xs font-medium shadow-2xs"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent className="rounded-2xl">
            <SelectItem value="all" className="rounded-xl text-xs">All Categories</SelectItem>
            {categories.map(c => <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs">{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        {canCreate && (
          <Button
            className="sm:hidden h-9 px-3.5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold shadow-2xs gap-1 shrink-0 cursor-pointer"
            onClick={() => dispatch({ type: 'SET_ADD_OPEN', payload: true })}
          >
            <Plus className="size-3.5" />
            <span>Add</span>
          </Button>
        )}
      </div>

      <FeeStructuresTable 
        loading={loading}
        filtered={filtered}
        canEdit={canEdit}
        canDelete={canDelete}
        onAssign={openAssignDialog}
        onEdit={handleEdit}
        onDelete={handleDelete}
        deleting={deleting}
      />

      <AddFeeStructureDialog 
        open={addOpen}
        onOpenChange={(v) => dispatch({ type: 'SET_ADD_OPEN', payload: v })}
        form={addForm}
        setForm={(data: any) => {
          if (typeof data === 'function') {
            dispatch({ type: 'SET_ADD_FORM', payload: data(addForm) });
          } else {
            dispatch({ type: 'SET_ADD_FORM', payload: data });
          }
        }}
        minCategories={minCategories}
        classes={classes}
        onAdd={handleAdd}
        adding={adding}
        academicYears={dbAcademicYears}
      />

      <EditFeeStructureDialog 
        open={editOpen}
        onOpenChange={(v) => dispatch({ type: 'SET_EDIT_OPEN', payload: v })}
        item={editItem}
        amount={editAmount}
        setAmount={(v) => dispatch({ type: 'SET_EDIT_AMOUNT', payload: v })}
        onSave={handleEditSave}
        saving={saving}
      />

      <AssignFeesDialog 
        open={assignOpen}
        onOpenChange={(v) => dispatch({ type: 'SET_ASSIGN_OPEN', payload: v })}
        struct={assignStruct}
        loading={assignLoading}
        data={assignData}
        selectedIds={selectedStudents}
        onToggle={toggleStudent}
        onSelectAll={selectAll}
        onSelectTransport={selectTransport}
        search={searchStudent}
        setSearch={(v) => dispatch({ type: 'SET_SEARCH_STUDENT', payload: v })}
        onSave={handleAssignSave}
        saving={assignSaving}
        debouncedSearch={debouncedSearch}
      />
    </div>
  );
}
