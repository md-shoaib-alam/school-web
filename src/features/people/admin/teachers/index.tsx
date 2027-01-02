"use client";

import { useRosterFab } from "@/hooks/use-roster-fab";
import { useRosterSearch } from "@/hooks/use-url-search";
import { useFirstListPaint } from "@/hooks/use-first-list-paint";
import { useReducer, useEffect, useMemo, useState } from "react";
import { useViewMode } from "@/hooks/use-view-mode";
import { toast } from "sonner";
import { useModulePermissions } from "@/features/identity/hooks/use-permissions";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";
import { useTeachers } from "@/lib/graphql/hooks/academic.hooks";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/graphql/keys";
import { Pagination } from "@/components/shared/pagination";
import { ErrorState } from "@/components/shared/error-state";
import { useSearchParams, useRouter, usePathname } from "next/navigation";

// Sub-components
import { TeacherDialog } from "./TeacherDialog";
import { TeacherProfileView } from "./TeacherProfileView";
import { TeacherSkeleton } from "./TeacherSkeleton";
import { TeacherProfileSkeleton } from "@/features/identity/shared/profile/TeacherProfileSkeleton";
import { TeachersHeader } from "./TeachersHeader";
import { TeachersTableView } from "./TeachersTableView";
import { TeachersGridView } from "./TeachersGridView";
import { LayoutGroup } from "framer-motion";
import { TeachersEmptyState } from "./TeachersEmptyState";
import { EntityTrashDialog } from "../../../students/admin/students/StudentTrashDialog";
import { Eye, Plus, MoreHorizontal, Trash2, Sparkles, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import dynamic from "next/dynamic";

const OpenUIDashboardPanel = dynamic(
  () => import("@/features/dashboard/admin/dashboard/components/OpenUIDashboardPanel").then((m) => m.OpenUIDashboardPanel),
  {
    ssr: false,
    loading: () => <p role="status" className="text-sm text-muted-foreground p-4">Loading AI dashboard…</p>,
  },
);

const TEACHER_AI_STARTER_PROMPTS = [
  "Build a faculty overview: active vs inactive teachers, gender breakdown, employment types, and qualifications",
  "Show teacher headcount grouped by department and designation",
  "Show teacher hiring and joining trends over the last 12 months and by year",
  "Summarize teacher attendance over the last 30 days with daily trend and status breakdown",
  "Show PF, ESI, and PT statutory benefit coverage across our faculty",
];
import { SearchInput } from "@/components/ui/search-input";
import type { TeacherInfo } from "./types";

const emptyFormData = {
  name: "",
  email: "",
  phone: "",
  qualification: "B.Ed",
  experience: "",
  password: "",
  gender: "male",
  dateOfBirth: "",
  teacherId: "",
  alternatePhone: "",
  address: "",
  role: "Faculty Member",
  subjects: "Mathematics",
  joiningDate: "",
  status: "active",
  employeeId: "",
  department: "",
  designation: "",
  employmentType: "full-time",
  bloodGroup: "",
  maritalStatus: "",
  nationality: "",
  religion: "",
  panNumber: "",
  aadhaarNumber: "",
  pfEnabled: false,
  esiEnabled: false,
  ptEnabled: false,
  avatar: "",
};

function validateTeacherForm(formData: typeof emptyFormData): boolean {
  if (!formData.name || !formData.email) {
    toast.error("Name and Email are required");
    return false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(formData.email)) {
    toast.error("Please enter a valid email address");
    return false;
  }

  return true;
}

function updateTeacherOptimistic(
  queryClient: any,
  queryKey: any[],
  editingTeacher: TeacherInfo,
  formData: typeof emptyFormData
) {
  const updatedTeacher = { ...editingTeacher, ...formData };
  queryClient.setQueryData(queryKey, (old: any) => {
    if (!old || !old.teachers) return old;
    return {
      ...old,
      teachers: old.teachers.map((t: any) => t.id === editingTeacher.id ? updatedTeacher : t)
    };
  });
}


type State = {
  dialogOpen: boolean;
  editingTeacher: TeacherInfo | null;
  formData: typeof emptyFormData;
  submitting: boolean;
  deletingId: string | null;
};

type Action =
  | { type: "OPEN_DIALOG"; payload: { teacher: TeacherInfo | null; formData: typeof emptyFormData } }
  | { type: "CLOSE_DIALOG" }
  | { type: "SET_FORM_DATA"; payload: typeof emptyFormData }
  | { type: "SET_SUBMITTING"; payload: boolean }
  | { type: "SET_DELETING_ID"; payload: string | null };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "OPEN_DIALOG":
      return {
        ...state,
        dialogOpen: true,
        editingTeacher: action.payload.teacher,
        formData: action.payload.formData,
      };
    case "CLOSE_DIALOG":
      return {
        ...state,
        dialogOpen: false,
        editingTeacher: null,
        formData: emptyFormData,
      };
    case "SET_FORM_DATA":
      return { ...state, formData: action.payload };
    case "SET_SUBMITTING":
      return { ...state, submitting: action.payload };
    case "SET_DELETING_ID":
      return { ...state, deletingId: action.payload };
    default:
      return state;
  }
}

const initialState: State = {
  dialogOpen: false,
  editingTeacher: null,
  formData: emptyFormData,
  submitting: false,
  deletingId: null,
};

export function AdminTeachers() {
  const currentTenantId = useAppStore(store => store.currentTenantId);
  const { canCreate, canEdit, canDelete } = useModulePermissions("teachers");
  const { headerRef, showFab } = useRosterFab();

  const { search, setSearch, currentPage, itemsPerPage, updateUrlParams } = useRosterSearch();
  const [state, dispatch] = useReducer(reducer, initialState);
  const { dialogOpen, editingTeacher, formData, submitting, deletingId } = state;
 

   const queryClient = useQueryClient();
 
   const searchParams = useSearchParams();
  const [trashOpen, setTrashOpen] = useState(() => searchParams.get("trash") === "1");
  const router = useRouter();
  const pathname = usePathname();
  const teacherUrlParam = searchParams.get("teacher") || searchParams.get("teacherId");


  const {
     data: teachersData,
     isLoading: loading,
     isError: teachersError,
     isRefetchError: teachersRefetchError,
     error: teachersErrorObj,
     refetch: refetchTeachers,
   } = useTeachers(
     currentTenantId || undefined,
     search || undefined,
     currentPage,
     itemsPerPage,
   );

  const teachers = useMemo(() => {
    const list = teachersData?.teachers || [];
    return list.toSorted((a, b) => 
      a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
    );
  }, [teachersData]);
  
  const totalItems = teachersData?.total || 0;
  const totalPages = teachersData?.totalPages || 1;
  const [viewMode, setViewMode] = useViewMode("teachers", "grid");

  // Only the first paint of the list arrives with a staggered entrance; a view switch
  // must not, or its items would fade while they are travelling to their new boxes.
  const enter = useFirstListPaint(!loading && teachers.length > 0);

  const handleOpenAdd = () => {
    dispatch({ type: "OPEN_DIALOG", payload: { teacher: null, formData: emptyFormData } });
  };

  const handleOpenEdit = (teacher: TeacherInfo) => {
    dispatch({
      type: "OPEN_DIALOG",
      payload: {
        teacher,
        formData: {
          ...emptyFormData,
          name: teacher.name,
          email: teacher.email,
          phone: teacher.phone || "",
          qualification: teacher.qualification || "B.Ed",
          experience: teacher.experience || "",
          address: teacher.address || "",
          role: teacher.role || "Faculty Member",
          joiningDate: teacher.joiningDate || "",
          status: teacher.status || "active",
          password: "",
          employeeId: teacher.employeeId || "",
          department: teacher.department || "",
          designation: teacher.designation || "",
          employmentType: teacher.employmentType || "full-time",
          gender: teacher.gender || "male",
          dateOfBirth: teacher.dateOfBirth || "",
          bloodGroup: teacher.bloodGroup || "",
          maritalStatus: teacher.maritalStatus || "",
          nationality: teacher.nationality || "",
          religion: teacher.religion || "",
          alternatePhone: teacher.alternatePhone || "",
          panNumber: teacher.panNumber || "",
          aadhaarNumber: teacher.aadhaarNumber || "",
          pfEnabled: !!teacher.pfEnabled,
          esiEnabled: !!teacher.esiEnabled,
          ptEnabled: !!teacher.ptEnabled,
          avatar: teacher.avatar || "",
        },
      },
    });
  };

  const submitTeacherRequest = async (isEdit: boolean, queryKey: any[]) => {
    dispatch({ type: "SET_SUBMITTING", payload: true });
    try {
      const url = "/api/teachers";
      const method = isEdit ? "PUT" : "POST";
      const res = await apiFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isEdit ? { id: editingTeacher?.id, ...formData } : formData),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Failed to ${isEdit ? "update" : "add"} teacher`);
      }

      dispatch({ type: "CLOSE_DIALOG" });
      queryClient.invalidateQueries({ queryKey: queryKeys.teachers });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard', currentTenantId] });
      return isEdit ? "Teacher updated" : "Teacher added";
    } finally {
      dispatch({ type: "SET_SUBMITTING", payload: false });
    }
  };

  const handleSubmit = async () => {
    if (!validateTeacherForm(formData)) {
      return;
    }

    const isEdit = !!editingTeacher;
    const queryKey = [queryKeys.teachers, currentTenantId, search, currentPage, itemsPerPage];

    if (isEdit && editingTeacher) {
      updateTeacherOptimistic(queryClient, queryKey, editingTeacher, formData);
    }

    toast.promise(
      submitTeacherRequest(isEdit, queryKey),
      {
        loading: `${editingTeacher ? "Updating" : "Adding"} teacher...`,
        success: (msg) => msg,
        error: (err: any) => err.message || "Action failed",
      },
    );
  };

  const deleteTeacherFromCache = (queryKey: any[], id: string) => {
    queryClient.setQueryData(queryKey, (old: any) => {
      if (!old || !old.teachers) return old;
      return {
        ...old,
        teachers: old.teachers.filter((t: any) => t.id !== id),
        total: Math.max(0, old.total - 1)
      };
    });
  };

  const deleteTeacherRequest = async (id: string, previousTeachers: any, queryKey: any[]) => {
    try {
      const res = await apiFetch(`/api/teachers?id=${id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Deletion failed");
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.teachers });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard', currentTenantId] });
      dispatch({ type: "SET_DELETING_ID", payload: null });
      throw new Error("Teacher record removed");
    } catch (err) {
      queryClient.setQueryData(queryKey, previousTeachers);
      throw err;
    }
  };

  const executeDeletion = async (id: string) => {
    const queryKey = [queryKeys.teachers, currentTenantId, search, currentPage, itemsPerPage];
    const previousTeachers = queryClient.getQueryData(queryKey);
    
    deleteTeacherFromCache(queryKey, id);

    toast.promise(
      deleteTeacherRequest(id, previousTeachers, queryKey),
      {
        loading: "Removing teacher record...",
        success: () => "",
        error: (err: any) => err.message,
      },
    );
  };

  const handleDelete = async (id: string) => {
    executeDeletion(id);
  };

  const [viewingTeacherSnapshot, setViewingTeacherSnapshot] = useState<TeacherInfo | null>(null);

  // Synchronize URL ?teacher= query parameter into viewingTeacher on initial load, refresh, or URL change
  const viewingTeacher = useMemo(() => {
    if (!teacherUrlParam) return null;
    const matches = (record: any) => record && [record.id, record.teacherId, record.username].includes(teacherUrlParam);
    return (teachers.find(matches) as unknown as TeacherInfo | undefined)
      ?? (matches(viewingTeacherSnapshot) ? viewingTeacherSnapshot : null);
  }, [teacherUrlParam, teachers, viewingTeacherSnapshot]);

  useEffect(() => {
    if (!teacherUrlParam) return;
    if (viewingTeacher) return;
    if (loading) return;
    const controller = new AbortController();
    (async () => {
      try {
        const res = await apiFetch(`/api/teachers?tenantId=${currentTenantId}&limit=1&reference=${encodeURIComponent(teacherUrlParam)}`, { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          const items = Array.isArray(data) ? data : data.items || data.teachers || [];
          const match = items.find(
            (t: any) => t.id === teacherUrlParam || t.teacherId === teacherUrlParam || t.username === teacherUrlParam
          );
          if (match && !controller.signal.aborted) {
            setViewingTeacherSnapshot(match);
            return;
          }
        }
        throw new Error("Profile unavailable");
      } catch {
        if (controller.signal.aborted) return;
        toast.error("Could not open the teacher profile");
        handleCloseView();
      }
    })();

    return () => {
      controller.abort();
    };
  }, [loading, teacherUrlParam, viewingTeacher, currentTenantId]);

  const handleOpenView = (teacher: TeacherInfo) => {
    setViewingTeacherSnapshot(teacher);
    const params = new URLSearchParams(searchParams.toString());
    params.set("teacher", (teacher as any).teacherId || (teacher as any).username || teacher.id);
    const newQuery = params.toString();
    router.push(newQuery ? `${pathname}?${newQuery}` : pathname, { scroll: false });
  };

  const handleCloseView = () => {
    setViewingTeacherSnapshot(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("teacher");
    params.delete("teacherId");
    const newQuery = params.toString();
    router.replace(newQuery ? `${pathname}?${newQuery}` : pathname, { scroll: false });
  };

  if (teacherUrlParam && !viewingTeacher) return <TeacherProfileSkeleton />;
  if (loading && !viewingTeacher) return <TeacherSkeleton />;

  if (viewingTeacher) {
    return (
      <div className="space-y-6">
        <TeacherProfileView
          key={viewingTeacher.id}
          teacher={viewingTeacher}
          onBack={handleCloseView}
          canEdit={canEdit}
          currentSession={teachersData?.currentSession || null}
          onEdit={(teacher) => {
            handleCloseView();
            handleOpenEdit(teacher);
          }}
        />

        <TeacherDialog
          open={dialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              dispatch({ type: "CLOSE_DIALOG" });
            }
          }}
          editingTeacher={editingTeacher}
          formData={formData}
          setFormData={(data: any) => dispatch({ type: "SET_FORM_DATA", payload: data })}
          submitting={submitting}
          onSubmit={handleSubmit}
          isFormValid={formData.name.trim() !== "" && formData.email.trim() !== ""}
        />
      </div>
    );
  }

  const isAiDashboardView = searchParams.get("action") === "ai-dashboard";
  const openAiDashboard = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("teacherId");
    params.set("action", "ai-dashboard");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };
  const closeAiDashboard = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("action");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  if (isAiDashboardView) {
    return (
      <div className="space-y-5 pb-10 animate-in fade-in duration-200">
        <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
          <div className="justify-self-start">
            <button
              type="button"
              onClick={closeAiDashboard}
              className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <ChevronLeft className="size-3.5 stroke-[2.25] text-slate-500 dark:text-zinc-400" />
              <span>Back to Teachers</span>
            </button>
          </div>
          <div className="inline-flex sm:hidden items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs truncate max-w-[60%]">
            <Sparkles className="size-3.5 text-brand dark:text-blue-400 shrink-0" />
            <span className="truncate">AI Dashboard</span>
          </div>
          <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
            <Sparkles className="size-3.5 text-brand dark:text-blue-400" />
            <span>Teachers AI Dashboard</span>
          </div>
          <div className="hidden sm:block" />
        </div>
        <OpenUIDashboardPanel
          scope="teachers"
          title="Teachers Live AI Dashboard"
          description="Ask questions focused on faculty — departments, qualifications, joining trends, benefits & attendance."
          placeholder="e.g. Show teacher headcount by department and designation..."
          editPlaceholder="Ask for a change (e.g. 'Add a chart showing PF, ESI, and PT coverage')..."
          starterPrompts={TEACHER_AI_STARTER_PROMPTS}
        />
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-6">
      {/* Mobile Sticky Search Bar (Sticks to top header for entire page) */}
      <div className="sticky -top-2.5 z-20 -mx-2.5 px-2.5 py-1.5 bg-background border-b border-border/40 sm:hidden">
        <div className="flex items-center gap-1.5">
          <SearchInput
            id="search_teachers_mobile"
            value={search}
            onChange={setSearch}
            placeholder="Search teachers..."
            delay={400}
            className="flex-1 min-w-0"
            inputClassName="h-9"
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="More teacher actions"
                className="size-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-2xs shrink-0 cursor-pointer"
              >
                <MoreHorizontal className="size-4 text-slate-600 dark:text-zinc-300" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onSelect={openAiDashboard}
                className="cursor-pointer"
              >
                <Sparkles className="size-4 mr-2 text-brand dark:text-blue-400" />
                AI Dashboard
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => setTrashOpen(true)}
                className="text-rose-600 dark:text-rose-400 focus:text-rose-600 dark:focus:text-rose-400 cursor-pointer"
              >
                <Trash2 className="size-4 mr-2 text-rose-600 dark:text-rose-400" />
                Trash
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Read-only banner */}
      {!canCreate && !canEdit && !canDelete && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/30 px-3 py-2">
          <Eye className="size-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">
            Read-only mode, you have view permission only for this module.
          </span>
        </div>
      )}

      <div ref={headerRef}>
        <TeachersHeader 
          search={search}
          onSearchChange={setSearch}
          viewMode={viewMode}
          setViewMode={setViewMode}
          canCreate={canCreate}
          onAddClick={handleOpenAdd}
          onAiDashboardClick={openAiDashboard}
          onTrashClick={() => setTrashOpen(true)}
        />
      </div>

      {teachersRefetchError && (
        <ErrorState compact message="Couldn’t refresh teachers. Showing cached results." onRetry={() => void refetchTeachers()} />
      )}
      {loading ? (
        <TeacherSkeleton />
      ) : teachersError && !teachersData ? (
        <ErrorState
          title="Failed to load teachers"
          message={teachersErrorObj instanceof Error ? teachersErrorObj.message : "Please try again."}
          onRetry={() => void refetchTeachers()}
        />
      ) : teachers.length === 0 ? (
        <TeachersEmptyState />
      ) : (
        <LayoutGroup id="teachers">
          {viewMode === "table" ? (
            <TeachersTableView 
              teachers={teachers}
              enter={enter}
              canEdit={canEdit}
              canDelete={canDelete}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
              deletingId={deletingId}
              setDeletingId={(id) => dispatch({ type: "SET_DELETING_ID", payload: id })}
              onView={handleOpenView}
              highlight={search}
            />
          ) : (
            <TeachersGridView 
              teachers={teachers}
              enter={enter}
              canEdit={canEdit}
              canDelete={canDelete}
              deletingId={deletingId}
              setDeletingId={(id) => dispatch({ type: "SET_DELETING_ID", payload: id })}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
              onView={handleOpenView}
              highlight={search}
            />
          )}
        </LayoutGroup>
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={(page) => {
          updateUrlParams(page, itemsPerPage);
        }}
        onLimitChange={(limit) => {
          updateUrlParams(1, limit);
        }}
      />

      <TeacherDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            dispatch({ type: "CLOSE_DIALOG" });
          }
        }}
        editingTeacher={editingTeacher}
        formData={formData}
        setFormData={(data: any) => dispatch({ type: "SET_FORM_DATA", payload: data })}
        submitting={submitting}
        onSubmit={handleSubmit}
        isFormValid={formData.name.trim() !== "" && formData.email.trim() !== ""}
      />

      {canCreate && (
        <button
          type="button"
          onClick={handleOpenAdd}
          aria-label="Add Teacher"
          aria-hidden={!showFab}
          tabIndex={showFab ? 0 : -1}
          className={`fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))] right-5 z-40 sm:hidden inline-flex items-center gap-1.5 h-11 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-5 text-xs font-semibold shadow-lg transition-all duration-200 cursor-pointer ${
            showFab
              ? "translate-y-0 opacity-100 pointer-events-auto"
              : "translate-y-4 opacity-0 pointer-events-none"
          }`}
        >
          <Plus className="size-4" strokeWidth={2.5} />
          Add Teacher
        </button>
      )}
      <EntityTrashDialog
        resource="teacher"
        open={trashOpen}
        onOpenChange={setTrashOpen}
        onRestored={() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.teachers });
        }}
      />
    </div>
  );
}
