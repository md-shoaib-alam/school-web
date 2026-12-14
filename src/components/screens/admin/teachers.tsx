"use client";

import { useReducer, useEffect, useMemo, useRef, useState } from "react";
import { useViewMode } from "@/hooks/use-view-mode";
import { toast } from "sonner";
import { useModulePermissions } from "@/hooks/use-permissions";
import { apiFetch } from "@/lib/api";
import { useAppStore } from "@/store/use-app-store";
import { useTeachers } from "@/lib/graphql/hooks/academic.hooks";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/graphql/keys";
import { Pagination } from "@/components/shared/pagination";
import { useSearchParams, useRouter, usePathname } from "next/navigation";

// Sub-components
import { TeacherDialog } from "./teachers/TeacherDialog";
import { TeacherDetailDialog } from "./teachers/TeacherDetailDialog";
import { TeacherProfileView } from "./teachers/TeacherProfileView";
import { TeacherSkeleton } from "./teachers/TeacherSkeleton";
import { TeacherProfileSkeleton } from "@/components/screens/profile/TeacherProfileSkeleton";
import { TeachersHeader } from "./teachers/TeachersHeader";
import { TeachersTableView } from "./teachers/TeachersTableView";
import { TeachersGridView } from "./teachers/TeachersGridView";
import { LayoutGroup } from "framer-motion";
import { TeachersEmptyState } from "./teachers/TeachersEmptyState";
import { EntityTrashDialog } from "./students/StudentTrashDialog";
import { Eye, Plus, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SearchInput } from "@/components/ui/search-input";
import type { TeacherInfo } from "./teachers/types";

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
  search: string;
  currentPage: number;
  itemsPerPage: number;
  dialogOpen: boolean;
  editingTeacher: TeacherInfo | null;
  formData: typeof emptyFormData;
  submitting: boolean;
  deletingId: string | null;
};

type Action =
  | { type: "SET_SEARCH"; payload: string }
  | { type: "SET_CURRENT_PAGE"; payload: number }
  | { type: "SET_ITEMS_PER_PAGE"; payload: number }
  | { type: "OPEN_DIALOG"; payload: { teacher: TeacherInfo | null; formData: typeof emptyFormData } }
  | { type: "CLOSE_DIALOG" }
  | { type: "SET_FORM_DATA"; payload: typeof emptyFormData }
  | { type: "SET_SUBMITTING"; payload: boolean }
  | { type: "SET_DELETING_ID"; payload: string | null };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_SEARCH":
      return { ...state, search: action.payload, currentPage: 1 };
    case "SET_CURRENT_PAGE":
      return { ...state, currentPage: action.payload };
    case "SET_ITEMS_PER_PAGE":
      return { ...state, itemsPerPage: action.payload, currentPage: 1 };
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
  search: "",
  currentPage: 1,
  itemsPerPage: 15,
  dialogOpen: false,
  editingTeacher: null,
  formData: emptyFormData,
  submitting: false,
  deletingId: null,
};

export function AdminTeachers() {
  const { currentTenantId } = useAppStore();
  const { canCreate, canEdit, canDelete } = useModulePermissions("teachers");
  const headerRef = useRef<HTMLDivElement>(null);
  const [showFab, setShowFab] = useState(false);

  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowFab(!entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const [state, dispatch] = useReducer(reducer, initialState);
  const { search, currentPage, itemsPerPage, dialogOpen, editingTeacher, formData, submitting, deletingId } = state;
 

   const queryClient = useQueryClient();
 
   const searchParams = useSearchParams();
  const [trashOpen, setTrashOpen] = useState(() => searchParams.get("trash") === "1");
  const router = useRouter();
  const pathname = usePathname();
  const pageParam = searchParams.get("page");
  const limitParam = searchParams.get("limit");
  const teacherUrlParam = searchParams.get("teacher") || searchParams.get("teacherId");

  // Sync initial URL search params into state (run once on mount)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const parsedLimit = limitParam ? Number(limitParam) : NaN;
    if (Number.isInteger(parsedLimit) && parsedLimit > 0) {
      dispatch({ type: "SET_ITEMS_PER_PAGE", payload: parsedLimit });
    }
    const parsedPage = pageParam ? Number(pageParam) : NaN;
    if (Number.isInteger(parsedPage) && parsedPage > 0) {
      dispatch({ type: "SET_CURRENT_PAGE", payload: parsedPage });
    }
  }, []);

  const updateUrlParams = (page: number, limit: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (page > 1) params.set("page", String(page)); else params.delete("page");
    if (limit !== 15) params.set("limit", String(limit)); else params.delete("limit");
    const newQuery = params.toString();
    router.replace(newQuery ? `${pathname}?${newQuery}` : pathname, { scroll: false });
  };

  const { data: teachersData, isLoading: loading } = useTeachers(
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
  const painted = useRef(false);
  const enter = !painted.current;
  useEffect(() => {
    if (!loading && teachers.length > 0) painted.current = true;
  }, [loading, teachers]);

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
  useEffect(() => {
    if (!teacherUrlParam) {
      if (viewingTeacherSnapshot) {
        setViewingTeacherSnapshot(null);
      }
      return;
    }

    // 1. Check if teacher is already in current teachers list
    const found = teachers.find(
      (t) => t.id === teacherUrlParam || (t as any).teacherId === teacherUrlParam || (t as any).username === teacherUrlParam
    );
    if (found) {
      if (viewingTeacherSnapshot?.id !== found.id) {
        setViewingTeacherSnapshot(found);
      }
      return;
    }

    // 2. If not in current page list, fetch this specific teacher
    let isMounted = true;
    (async () => {
      try {
        const res = await apiFetch(`/api/teachers?tenantId=${currentTenantId}&search=${encodeURIComponent(teacherUrlParam)}`);
        if (res.ok) {
          const data = await res.json();
          const items = Array.isArray(data) ? data : data.teachers || [];
          const match = items.find(
            (t: any) => t.id === teacherUrlParam || t.teacherId === teacherUrlParam || t.username === teacherUrlParam
          );
          if (match && isMounted) {
            setViewingTeacherSnapshot(match);
          }
        }
      } catch (err) {
        console.error("Failed to load teacher from URL:", err);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [teacherUrlParam, teachers, currentTenantId]);

  // Derive viewing teacher dynamically from the latest teachers list
  const viewingTeacher = useMemo(() => {
    if (!viewingTeacherSnapshot) return null;
    return teachers.find((t) => t.id === viewingTeacherSnapshot.id) || viewingTeacherSnapshot;
  }, [teachers, viewingTeacherSnapshot]);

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
  if (loading) return <TeacherSkeleton />;

  if (viewingTeacher) {
    return (
      <div className="space-y-6">
        <TeacherProfileView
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

  return (
    <div className="space-y-3 sm:space-y-6">
      {/* Mobile Sticky Search Bar (Sticks to top header for entire page) */}
      <div className="sticky -top-4 z-20 -mx-4 px-2 py-1.5 bg-background border-b border-border/40 sm:hidden">
        <div className="flex items-center gap-1.5">
          <SearchInput
            id="search_teachers_mobile"
            value={search}
            onChange={(val) => dispatch({ type: "SET_SEARCH", payload: val })}
            placeholder="Search teachers..."
            delay={400}
            className="flex-1"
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
                onSelect={() => setTrashOpen(true)}
                className="text-rose-600 focus:text-rose-600 cursor-pointer"
              >
                <Trash2 className="size-4 mr-2" />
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
          onSearchChange={(val) => dispatch({ type: "SET_SEARCH", payload: val })}
          viewMode={viewMode}
          setViewMode={setViewMode}
          canCreate={canCreate}
          onAddClick={handleOpenAdd}
          onTrashClick={() => setTrashOpen(true)}
        />
      </div>

      {loading ? (
        <TeacherSkeleton />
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
          dispatch({ type: "SET_CURRENT_PAGE", payload: page });
          updateUrlParams(page, itemsPerPage);
        }}
        onLimitChange={(limit) => {
          dispatch({ type: "SET_ITEMS_PER_PAGE", payload: limit });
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
          className={`fixed bottom-6 right-5 z-40 sm:hidden inline-flex items-center gap-1.5 h-11 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white px-5 text-xs font-semibold shadow-lg transition-all duration-200 cursor-pointer ${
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
