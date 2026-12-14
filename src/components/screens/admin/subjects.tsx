"use client";

import { useState, useReducer, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Eye, Search, Plus, School, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useModulePermissions } from "@/hooks/use-permissions";
import { useAppStore } from "@/store/use-app-store";
import { useViewMode } from "@/hooks/use-view-mode";
import { toast } from "sonner";

// Sub-components
import { SubjectsHeader } from "./subjects/SubjectsHeader";
import { SubjectsFilters } from "./subjects/SubjectsFilters";
import { SubjectsTableView } from "./subjects/SubjectsTableView";
import { SubjectsGridView } from "./subjects/SubjectsGridView";
import { SubjectDialogs } from "./subjects/SubjectDialogs";
import { Skeleton } from "@/components/ui/skeleton";
import { LayoutGroup } from "framer-motion";

interface SubjectInfo {
  id: string;
  name: string;
  code: string;
  className: string;
  teacherName?: string;
  classId: string;
  teacherId: string;
}

const emptyForm = { name: "", code: "", classId: "", teacherId: "" };

type State = {
  search: string;
  classFilter: string;
  createOpen: boolean;
  form: typeof emptyForm;
  editOpen: boolean;
  editForm: { id: string } & typeof emptyForm;
  deleteDialogOpen: boolean;
  deleteTarget: SubjectInfo | null;
};

type Action =
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_CLASS_FILTER'; payload: string }
  | { type: 'SET_CREATE_OPEN'; payload: boolean }
  | { type: 'SET_FORM'; payload: Partial<typeof emptyForm> }
  | { type: 'OPEN_EDIT'; payload: SubjectInfo }
  | { type: 'SET_EDIT_OPEN'; payload: boolean }
  | { type: 'SET_EDIT_FORM'; payload: Partial<{ id: string } & typeof emptyForm> }
  | { type: 'OPEN_DELETE'; payload: SubjectInfo }
  | { type: 'SET_DELETE_OPEN'; payload: boolean };

const initialState: State = {
  search: "",
  classFilter: "",
  createOpen: false,
  form: { ...emptyForm },
  editOpen: false,
  editForm: { id: "", ...emptyForm },
  deleteDialogOpen: false,
  deleteTarget: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_SEARCH':
      return { ...state, search: action.payload };
    case 'SET_CLASS_FILTER':
      return { ...state, classFilter: action.payload };
    case 'SET_CREATE_OPEN':
      return { ...state, createOpen: action.payload, form: action.payload ? state.form : { ...emptyForm } };
    case 'SET_FORM':
      return { ...state, form: { ...state.form, ...action.payload } };
    case 'OPEN_EDIT':
      return {
        ...state,
        editOpen: true,
        editForm: {
          id: action.payload.id,
          name: action.payload.name,
          code: action.payload.code,
          classId: action.payload.classId,
          teacherId: action.payload.teacherId || "",
        },
      };
    case 'SET_EDIT_OPEN':
      return { ...state, editOpen: action.payload };
    case 'SET_EDIT_FORM':
      return { ...state, editForm: { ...state.editForm, ...action.payload } };
    case 'OPEN_DELETE':
      return { ...state, deleteDialogOpen: true, deleteTarget: action.payload };
    case 'SET_DELETE_OPEN':
      return { ...state, deleteDialogOpen: action.payload, deleteTarget: action.payload ? state.deleteTarget : null };
    default:
      return state;
  }
}

export function AdminSubjects() {
  const { currentTenantId } = useAppStore();
  const { canCreate, canEdit, canDelete } = useModulePermissions("subjects");
  const queryClient = useQueryClient();

  const { data: subjects = [], isLoading: subjectsLoading } = useQuery({
    queryKey: ["subjects", currentTenantId],
    queryFn: async () => {
      const res = await apiFetch("/api/subjects");
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: classes = [], isLoading: classesLoading } = useQuery({
    queryKey: ["classes", "min"],
    queryFn: async () => {
      const res = await apiFetch("/api/classes?mode=min");
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: teachers = [], isLoading: teachersLoading } = useQuery({
    queryKey: ["teachers", "min"],
    queryFn: async () => {
      const res = await apiFetch("/api/teachers?mode=min");
      if (!res.ok) return [];
      return res.json();
    },
  });

  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    search,
    classFilter,
    createOpen,
    form,
    editOpen,
    editForm,
    deleteDialogOpen,
    deleteTarget,
  } = state;

  const [viewMode, setViewMode] = useViewMode("subjects", "table");

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiFetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create subject");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["subjects"] }),
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiFetch("/api/subjects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update subject");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["subjects"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiFetch(`/api/subjects?id=${id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to delete subject");
      }
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["subjects"] }),
  });

  const loading = (subjectsLoading && subjects.length === 0) || (classesLoading && classes.length === 0);

  const filtered = (subjects as SubjectInfo[]).filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
      s.code.toLowerCase().includes(search.toLowerCase()) || 
      s.className.toLowerCase().includes(search.toLowerCase()) ||
      (s.teacherName && s.teacherName.toLowerCase().includes(search.toLowerCase()));
    const matchesClass = classFilter === "all" || s.classId === classFilter;
    return matchesSearch && matchesClass;
  });

  // Only the first paint of the list arrives with a staggered entrance; a view switch
  // must not, or its items would fade while they are travelling to their new boxes.
  const painted = useRef(false);
  const enter = !painted.current;
  useEffect(() => {
    // The "Select a Class" gate shows no list, so paint counts only once the
    // filtered subjects are actually there.
    if (!loading && filtered.length > 0) painted.current = true;
  }, [loading, filtered]);

  const handleCreate = async () => {
    if (!form.name || !form.code || !form.classId) {
      toast.error("Please fill in all required fields");
      return;
    }
    const promise = createMutation.mutateAsync({ ...form, teacherId: form.teacherId || null });
    toast.promise(promise, { loading: "Creating subject...", success: "Subject created successfully!", error: (err: any) => err.message || "Failed to create subject" });
    try {
      await promise;
      dispatch({ type: 'SET_CREATE_OPEN', payload: false });
    } catch {}
  };

  const handleEdit = async () => {
    if (!editForm.name || !editForm.code || !editForm.classId) {
      toast.error("Please fill in all required fields");
      return;
    }
    const promise = updateMutation.mutateAsync({ ...editForm, teacherId: editForm.teacherId || null });
    toast.promise(promise, { loading: "Updating subject...", success: "Subject updated successfully!", error: (err: any) => err.message || "Failed to update subject" });
    try {
      await promise;
      dispatch({ type: 'SET_EDIT_OPEN', payload: false });
    } catch {}
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const promise = (async () => {
      await deleteMutation.mutateAsync(deleteTarget.id);
      dispatch({ type: 'SET_DELETE_OPEN', payload: false });
      return "Subject record removed";
    })();
    toast.promise(promise, { loading: "Deleting subject...", success: (msg) => msg, error: (err: any) => err.message });
    try { await promise; } catch {}
  };

  return (
    <div className="space-y-2.5 sm:space-y-5">
      {/* Read-only banner */}
      {!canCreate && !canEdit && !canDelete && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/30 px-3 py-2">
          <Eye className="size-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">
            Read-only mode, you have view permission only for this module.
          </span>
        </div>
      )}

      <div className="hidden sm:block">
        <SubjectsHeader 
          totalSubjects={subjects.length}
          canCreate={canCreate}
          onAddClick={() => dispatch({ type: 'SET_CREATE_OPEN', payload: true })}
        />
      </div>

      {/* Mobile Sticky Search Bar + Add Subject (Sticks to top header on scroll) */}
      <div className="sticky -top-4 z-20 -mx-4 px-2 py-1.5 bg-background border-b border-border/40 sm:hidden flex items-center gap-1.5">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" aria-hidden="true" />
          <Input
            placeholder="Search subjects…"
            className="pl-9 pr-8 w-full bg-card h-9 rounded-full border-slate-200/90 dark:border-zinc-800 text-sm shadow-2xs"
            value={search}
            onChange={(e) => dispatch({ type: 'SET_SEARCH', payload: e.target.value })}
          />
          {search.length > 0 && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => dispatch({ type: 'SET_SEARCH', payload: '' })}
              className="absolute right-2 top-1/2 -translate-y-1/2 size-5 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <X className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}
        </div>
        {canCreate && (
          <Button
            size="sm"
            className="rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white shrink-0 h-9 px-3.5 text-xs font-semibold shadow-2xs cursor-pointer"
            onClick={() => dispatch({ type: 'SET_CREATE_OPEN', payload: true })}
          >
            <Plus className="size-3.5 mr-1" aria-hidden="true" /> Add Subject
          </Button>
        )}
      </div>

      <SubjectsFilters 
        search={search}
        onSearchChange={(v) => dispatch({ type: 'SET_SEARCH', payload: v })}
        classFilter={classFilter}
        onClassFilterChange={(v) => dispatch({ type: 'SET_CLASS_FILTER', payload: v })}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />

      {loading ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="h-40">
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !classFilter ? (
        <div className="animate-in fade-in-50 duration-300 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 flex items-center justify-center shrink-0">
              <School className="size-4 text-[#0D9488] dark:text-teal-300" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-foreground">Select a Class</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {(classes || []).map((c: any) => (
              <button
                key={c.id}
                type="button"
                onClick={() => dispatch({ type: 'SET_CLASS_FILTER', payload: c.id })}
                className="group relative flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-4 sm:py-5 text-center shadow-2xs hover:border-[#0D9488]/60 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] transition-all duration-200 active:scale-[0.98] cursor-pointer overflow-hidden"
              >
                <span className="size-10 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 group-hover:bg-[#d5ece7] dark:group-hover:bg-teal-900/60 flex items-center justify-center transition-colors duration-200">
                  <School className="size-4 text-[#0D9488] dark:text-teal-300" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-foreground leading-tight">{c.name}</span>
                <span className="text-[10px] font-semibold text-[#0D9488] dark:text-teal-300 bg-[#E6F4F1] dark:bg-teal-950/50 border border-[#0D9488]/20 px-2.5 py-0.5 rounded-full">{c.section}</span>
              </button>
            ))}
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-dashed border-2 bg-transparent">
          <CardContent className="py-20 text-center text-muted-foreground">
            <BookOpen className="size-12 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">No subjects found</p>
            <p className="text-sm text-muted-foreground">Try adjusting your search or filters.</p>
          </CardContent>
        </Card>
      ) : (
        <LayoutGroup id="subjects">
          {viewMode === "table" ? (
            <SubjectsTableView 
              filtered={filtered}
              enter={enter}
              canEdit={canEdit}
              canDelete={canDelete}
              onEdit={(s) => dispatch({ type: 'OPEN_EDIT', payload: s })}
              onDelete={(s) => dispatch({ type: 'OPEN_DELETE', payload: s })}
            />
          ) : (
            <SubjectsGridView 
              filtered={filtered}
              enter={enter}
              canEdit={canEdit}
              canDelete={canDelete}
              onEdit={(s) => dispatch({ type: 'OPEN_EDIT', payload: s })}
              onDelete={(s) => dispatch({ type: 'OPEN_DELETE', payload: s })}
            />
          )}
        </LayoutGroup>
      )}

      <SubjectDialogs 
        createOpen={createOpen}
        setCreateOpen={(v) => dispatch({ type: 'SET_CREATE_OPEN', payload: v })}
        form={form}
        setForm={(v) => dispatch({ type: 'SET_FORM', payload: v })}
        classes={classes}
        teachers={teachers}
        onCreate={handleCreate}
        creating={createMutation.isPending}
        editOpen={editOpen}
        setEditOpen={(v) => dispatch({ type: 'SET_EDIT_OPEN', payload: v })}
        editForm={editForm}
        setEditForm={(v) => dispatch({ type: 'SET_EDIT_FORM', payload: v })}
        onEdit={handleEdit}
        updating={updateMutation.isPending}
        deleteOpen={deleteDialogOpen}
        setDeleteOpen={(v) => dispatch({ type: 'SET_DELETE_OPEN', payload: v })}
        deleteTarget={deleteTarget}
        onDelete={handleDelete}
      />
    </div>
  );
}
