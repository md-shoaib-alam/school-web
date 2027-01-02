"use client";

import { useRosterFab } from "@/hooks/use-roster-fab";
import { useRosterSearch } from "@/hooks/use-url-search";
import { useFirstListPaint } from "@/hooks/use-first-list-paint";
import { useReducer, useMemo, useEffect, useState } from "react";
import {
  useGraphQLMutation,
  useAssignRoleToUser,
} from "@/lib/graphql/hooks";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  LayoutGrid,
  List,
  Trash2,
  MoreHorizontal,
  Users
} from "lucide-react";
import { SearchInput } from "@/components/ui/search-input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAppStore } from "@/store/use-app-store";
import { useStaff, useCustomRoles } from "@/lib/graphql/hooks";
import { useModulePermissions } from "@/features/identity/hooks/use-permissions";
import { Pagination } from "@/components/shared/pagination";
import { ErrorState } from "@/components/shared/error-state";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { LayoutGroup, LazyMotion, domMax, m } from "framer-motion";

// Sub-components
import { StaffTable } from "./StaffTable";
import { StaffCard } from "./StaffCard";
import { StaffDialog } from "./StaffDialog";
import { StaffSkeleton } from "./StaffSkeleton";
import { StaffProfileView } from "./StaffProfileView";
import { EntityTrashDialog } from "../../../students/admin/students/StudentTrashDialog";

// Types
import { StaffMember, StaffFormData, emptyFormData } from "./types";

const premiumLayoutTransition = {
  type: "spring",
  stiffness: 280,
  damping: 28,
  mass: 0.7
} as const;

// --- GraphQL Operations ---

const CREATE_USER = `
  mutation CreateStaff($data: CreateUserInput!) {
    createUser(data: $data) {
      id
      name
    }
  }
`;

const UPDATE_USER = `
  mutation UpdateUser($id: ID!, $data: UpdateUserInput!) {
    updateUser(id: $id, data: $data) {
      id
      name
    }
  }
`;

const DELETE_USER = `
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id)
  }
`;

type State = {
  viewMode: 'table' | 'grid';
  dialogOpen: boolean;
  editingMember: StaffMember | null;
  formData: StaffFormData;
  submitting: boolean;
  deleteAlertOpen: boolean;
  memberToDelete: StaffMember | null;
  viewDialogOpen: boolean;
  viewingMember: StaffMember | null;
};

type Action =
  | { type: 'SET_VIEW_MODE'; payload: 'table' | 'grid' }
  | { type: 'OPEN_CREATE' }
  | { type: 'OPEN_EDIT'; payload: StaffMember }
  | { type: 'CLOSE_DIALOG' }
  | { type: 'SET_FORM_DATA'; payload: StaffFormData }
  | { type: 'SET_SUBMITTING'; payload: boolean }
  | { type: 'OPEN_DELETE'; payload: StaffMember }
  | { type: 'CLOSE_DELETE' }
  | { type: 'OPEN_VIEW'; payload: StaffMember }
  | { type: 'CLOSE_VIEW' };

const initialState: State = {
  viewMode: 'table',
  dialogOpen: false,
  editingMember: null,
  formData: emptyFormData,
  submitting: false,
  deleteAlertOpen: false,
  memberToDelete: null,
  viewDialogOpen: false,
  viewingMember: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.payload };
    case 'OPEN_CREATE':
      return { ...state, editingMember: null, formData: emptyFormData, dialogOpen: true };
    case 'OPEN_EDIT':
      return {
        ...state,
        editingMember: action.payload,
        formData: {
          ...emptyFormData,
          name: action.payload.name,
          email: action.payload.email,
          phone: action.payload.phone || "",
          address: action.payload.address || "",
          customRoleId: action.payload.customRole?.id || "",
          isActive: action.payload.isActive,
          employeeId: action.payload.employeeId || "",
          department: action.payload.department || "",
          designation: action.payload.designation || "",
          employmentType: action.payload.employmentType || "full-time",
          joiningDate: action.payload.joiningDate || "",
          dateOfBirth: action.payload.dateOfBirth || "",
          gender: action.payload.gender || "",
          bloodGroup: action.payload.bloodGroup || "",
          maritalStatus: action.payload.maritalStatus || "",
          nationality: action.payload.nationality || "",
          religion: action.payload.religion || "",
          alternatePhone: action.payload.alternatePhone || "",
          panNumber: action.payload.panNumber || "",
          aadhaarNumber: action.payload.aadhaarNumber || "",
          pfEnabled: !!action.payload.pfEnabled,
          esiEnabled: !!action.payload.esiEnabled,
          ptEnabled: !!action.payload.ptEnabled,
          avatar: action.payload.avatar || "",
        },
        dialogOpen: true,
      };
    case 'CLOSE_DIALOG':
      return { ...state, dialogOpen: false };
    case 'SET_FORM_DATA':
      return { ...state, formData: action.payload };
    case 'SET_SUBMITTING':
      return { ...state, submitting: action.payload };
    case 'OPEN_DELETE':
      return { ...state, memberToDelete: action.payload, deleteAlertOpen: true };
    case 'CLOSE_DELETE':
      return { ...state, deleteAlertOpen: false };
    case 'OPEN_VIEW':
      return { ...state, viewingMember: action.payload, viewDialogOpen: true };
    case 'CLOSE_VIEW':
      return { ...state, viewingMember: null, viewDialogOpen: false };
    default:
      return state;
  }
}
export function AdminStaff() {
  const currentTenantId = useAppStore(store => store.currentTenantId);
  const { canCreate, canEdit, canDelete } = useModulePermissions("staff");
  const { headerRef, showFab } = useRosterFab();
  const queryClient = useQueryClient();
  const { search, setSearch, currentPage, updateUrlParams } = useRosterSearch();
  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    viewMode,
    dialogOpen,
    editingMember,
    formData,
    submitting,
    deleteAlertOpen,
    memberToDelete,
    viewDialogOpen,
    viewingMember,
  } = state;


  // --- Queries ---
  const { 
    data: staffResponse, 
    isLoading: loadingStaff, 
    isError: staffError,
    isRefetchError: staffRefetchError,
    error: staffErrorObj,
    refetch: refetchStaff 
  } = useStaff(
    currentTenantId || undefined, 
    "staff", 
    search || undefined, 
    currentPage, 
    12
  );
  
  const { data: roles = [] } = useCustomRoles(dialogOpen || viewingMember ? currentTenantId || undefined : undefined);

  // --- Mutations ---
  const { mutateAsync: createUser } = useGraphQLMutation<{ createUser: { id: string, name: string } }, any>(CREATE_USER);
  const { mutateAsync: updateUser } = useGraphQLMutation<{ updateUser: { id: string, name: string } }, any>(UPDATE_USER);
  const { mutateAsync: deleteUser } = useGraphQLMutation<{ deleteUser: boolean }, any>(DELETE_USER);
  const { mutateAsync: assignRole } = useAssignRoleToUser();

  // Load view mode preference
  useEffect(() => {
    const saved = localStorage.getItem('staff_view_mode') as 'table' | 'grid';
    if (saved) dispatch({ type: 'SET_VIEW_MODE', payload: saved });
  }, []);

  // Save view mode preference
  const toggleView = (mode: 'table' | 'grid') => {
    dispatch({ type: 'SET_VIEW_MODE', payload: mode });
    localStorage.setItem('staff_view_mode', mode);
  };

  // --- Handlers ---

  const handleOpenCreate = () => dispatch({ type: 'OPEN_CREATE' });

  const handleOpenEdit = (member: StaffMember) => dispatch({ type: 'OPEN_EDIT', payload: member });

  const handleSubmit = async () => {
    if (!formData.name || !formData.email || (!editingMember && !formData.password)) {
      toast.error("Please fill in all required fields");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    dispatch({ type: 'SET_SUBMITTING', payload: true });
    try {
      const payload: any = { ...formData, customRoleId: formData.customRoleId || null };
      const headers = { "Content-Type": "application/json" };

      if (editingMember) {
        // OPTIMISTIC UPDATE: Update the UI instantly
        const updatedStaff = {
          ...editingMember,
          ...formData,
          customRole: roles.find(r => r.id === formData.customRoleId) || editingMember.customRole
        };

        const queryKey = ["staff", currentTenantId, "staff", search || undefined, currentPage, 12];
        queryClient.setQueryData(queryKey, (old: any) => {
          if (!old || !old.staff) return old;
          return {
            ...old,
            staff: old.staff.map((m: any) => m.id === editingMember.id ? updatedStaff : m)
          };
        });

        const res = await apiFetch("/api/staff", {
          method: "PUT",
          headers,
          body: JSON.stringify({ id: editingMember.id, ...payload }),
        });
        if (!res.ok) {
          const e = await res.json().catch(() => ({}));
          throw new Error(e.error || "Failed to update staff");
        }

        toast.success("Staff member updated");
      } else {
        const res = await apiFetch("/api/staff", {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const e = await res.json().catch(() => ({}));
          throw new Error(e.error || "Failed to create staff");
        }
        toast.success("New staff member created");
      }
      dispatch({ type: 'CLOSE_DIALOG' });
      refetchStaff();
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    } finally {
      dispatch({ type: 'SET_SUBMITTING', payload: false });
    }
  };

  const handleDelete = async () => {
    if (!memberToDelete) return;
    try {
      await deleteUser({ id: memberToDelete.id });
      toast.success("Staff member deleted");
      dispatch({ type: 'CLOSE_DELETE' });
      refetchStaff();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete");
    }
  };

  // --- Derived ---
  const staff = useMemo(() => {
    let list = (staffResponse?.staff || []) as StaffMember[];
    
    // 🔡 Sort alphabetically (Natural Sort: 1, 2, 10)
    return list.toSorted((a, b) => 
      a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
    );
  }, [staffResponse]);

  const totalItems = staffResponse?.total || 0;
  const totalPages = staffResponse?.totalPages || 1;

  // Only the first paint of the list arrives with a staggered entrance; a view switch
  // must not, or its items would fade while they are travelling to their new boxes.
  const enter = useFirstListPaint(!loadingStaff && staff.length > 0);

  const searchParams = useSearchParams();
  const [trashOpen, setTrashOpen] = useState(() => searchParams.get("trash") === "1");
  const router = useRouter();
  const pathname = usePathname();
  const staffUrlParam = searchParams.get("staff") || searchParams.get("staffId");

  // Synchronize URL ?staff= query parameter into viewingMember on initial load, refresh, or URL change
  useEffect(() => {
    if (!staffUrlParam) {
      if (viewingMember) {
        dispatch({ type: 'CLOSE_VIEW' });
      }
      return;
    }

    // 1. Check if staff member is already in current staff list
    const found = staff.find(
      (m) => m.id === staffUrlParam || (m as any).username === staffUrlParam
    );
    if (found) {
      if (viewingMember?.id !== found.id) {
        dispatch({ type: 'OPEN_VIEW', payload: found });
      }
      return;
    }

    // 2. If not in current page list, fetch via API
    if (loadingStaff) return;
    if (viewingMember?.id === staffUrlParam || (viewingMember as any)?.username === staffUrlParam) return;
    const controller = new AbortController();
    (async () => {
      try {
        const res = await apiFetch(`/api/staff?tenantId=${currentTenantId}&limit=1&reference=${encodeURIComponent(staffUrlParam)}`, { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          const items = Array.isArray(data) ? data : data.staff || [];
          const match = items.find(
            (m: any) => m.id === staffUrlParam || m.username === staffUrlParam
          );
          if (match && !controller.signal.aborted) {
            dispatch({ type: 'OPEN_VIEW', payload: match });
            return;
          }
        }
        throw new Error("Profile unavailable");
      } catch {
        if (controller.signal.aborted) return;
        toast.error("Could not open the staff profile");
        handleCloseView();
      }
    })();

    return () => {
      controller.abort();
    };
  }, [loadingStaff, staffUrlParam, staff, currentTenantId, viewingMember]);

  const handleOpenView = (member: StaffMember) => {
    dispatch({ type: 'OPEN_VIEW', payload: member });
    const params = new URLSearchParams(searchParams.toString());
    params.set("staff", (member as any).username || member.id);
    const newQuery = params.toString();
    router.push(newQuery ? `${pathname}?${newQuery}` : pathname, { scroll: false });
  };

  const handleCloseView = () => {
    dispatch({ type: 'CLOSE_VIEW' });
    const params = new URLSearchParams(searchParams.toString());
    params.delete("staff");
    params.delete("staffId");
    const newQuery = params.toString();
    router.replace(newQuery ? `${pathname}?${newQuery}` : pathname, { scroll: false });
  };

  if (staffUrlParam ? (!viewingMember || (viewingMember.id !== staffUrlParam && (viewingMember as any).username !== staffUrlParam)) : loadingStaff) return <StaffSkeleton />;

  return (
    <>
      {dialogOpen ? (
        <StaffDialog
          open={dialogOpen}
          onOpenChange={(open) => dispatch({ type: open ? 'OPEN_CREATE' : 'CLOSE_DIALOG' })}
          member={editingMember}
          formData={formData}
          setFormData={(fd) => dispatch({ type: 'SET_FORM_DATA', payload: fd })}
          roles={roles}
          submitting={submitting}
          onSubmit={handleSubmit}
        />
      ) : viewingMember ? (
        <StaffProfileView
          key={viewingMember.id}
          member={viewingMember}
          roles={roles}
          onBack={handleCloseView}
          canEdit={canEdit}
          currentSession={staffResponse?.currentSession || null}
          onEditModal={(m) => {
            handleCloseView();
            handleOpenEdit(m);
          }}
        />
      ) : (
        <div className="space-y-3 sm:space-y-5">
          {/* Mobile Sticky Search Bar (Sticks to top header for entire page) */}
          <div className="sticky -top-2.5 z-20 -mx-2.5 px-2.5 py-1.5 bg-background border-b border-border/40 sm:hidden">
            <div className="flex items-center gap-1.5">
              <SearchInput
                id="search_staff_mobile"
                value={search}
                onChange={setSearch}
                placeholder="Search by name, email, phone..."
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
                    aria-label="More staff actions"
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

          {/* Header */}
          <div ref={headerRef} className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <SearchInput
              id="search_staff"
              value={search}
              onChange={setSearch}
              placeholder="Search by name, email, phone..."
              delay={400}
              className="hidden sm:block w-full sm:max-w-sm flex-1 order-2 sm:order-1"
            />

            <div className="flex items-center justify-between sm:justify-start gap-2.5 w-full sm:w-auto order-1 sm:order-2">
              <div className="flex items-center gap-1 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs">
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "h-7 rounded-full px-3 gap-1.5 text-xs font-medium",
                    viewMode === 'table'
                      ? "bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300"
                      : "text-slate-500 hover:text-slate-800 dark:text-zinc-400"
                  )}
                  onClick={() => toggleView('table')}
                >
                  <List className="size-3.5" />
                  <span className="hidden sm:inline">List</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "h-7 rounded-full px-3 gap-1.5 text-xs font-medium",
                    viewMode === 'grid'
                      ? "bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300"
                      : "text-slate-500 hover:text-slate-800 dark:text-zinc-400"
                  )}
                  onClick={() => toggleView('grid')}
                >
                  <LayoutGrid className="size-3.5" />
                  <span className="hidden sm:inline">Grid</span>
                </Button>
              </div>

              {canCreate && (
                <Button className="h-9 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-4 text-xs font-semibold shrink-0 gap-1.5 shadow-2xs cursor-pointer" onClick={handleOpenCreate}>
                  <Plus className="size-3.5" /> Add Staff
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="More staff actions"
                    className="hidden sm:inline-flex size-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-2xs shrink-0 cursor-pointer"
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

          {/* Content */}
          <div>
              {staffRefetchError && (
                <ErrorState compact className="mb-4" message="Couldn’t refresh staff. Showing cached results." onRetry={() => void refetchStaff()} />
              )}
              {loadingStaff ? (
                <StaffSkeleton />
              ) : staffError && !staffResponse ? (
                <ErrorState
                  title="Failed to load staff"
                  message={staffErrorObj instanceof Error ? staffErrorObj.message : "Please try again."}
                  onRetry={() => void refetchStaff()}
                />
              ) : staff.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs px-6 py-16 sm:py-20 text-center">
                  <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
                    <Users className="size-6" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-foreground tracking-tight">
                    No staff members found
                  </h3>
                  <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {search.trim()
                      ? `No staff match "${search}". Try a different name, email, or phone number.`
                      : "Add a staff member to start managing your school team."}
                  </p>
                </div>
              ) : (
                <LayoutGroup id="staff">
                  {viewMode === 'table' ? (
                    <StaffTable
                      staff={staff}
                      enter={enter}
                      onEdit={handleOpenEdit}
                      onDelete={(m) => dispatch({ type: 'OPEN_DELETE', payload: m })}
                      onView={handleOpenView}
                      canEdit={canEdit}
                      canDelete={canDelete}
                      highlight={search}
                    />
                  ) : (
                    <LazyMotion features={domMax}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
                        {staff.map((member, index) => (
                          <m.div
                            key={member.id}
                            id={`staff-item-${member.id}`}
                            layoutId={`staff-${member.id}`}
                            initial={enter ? { y: 6 } : undefined}
                            animate={{ y: 0 }}
                            transition={enter ? { ...premiumLayoutTransition, delay: Math.min(index, 10) * 0.03 } : premiumLayoutTransition}
                          >
                            <StaffCard
                              member={member}
                              onEdit={handleOpenEdit}
                              onDelete={(m) => dispatch({ type: 'OPEN_DELETE', payload: m })}
                              onView={handleOpenView}
                              canEdit={canEdit}
                              canDelete={canDelete}
                              highlight={search}
                            />
                          </m.div>
                        ))}
                      </div>
                    </LazyMotion>
                  )}
                </LayoutGroup>
              )}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={12}
            onPageChange={updateUrlParams}
          />
        </div>
      )}

      {/* Dialogs */}
      <ConfirmDialog
        open={deleteAlertOpen}
        onOpenChange={(open) => dispatch({ type: open ? 'CLOSE_DELETE' : 'CLOSE_DELETE' })}
        title="Delete Staff Member"
        description={
          <>
            This will permanently delete <strong className="font-semibold text-foreground">{memberToDelete?.name}</strong> and remove their access to the system.
          </>
        }
        confirmLabel="Delete Member"
        onCancel={() => dispatch({ type: 'CLOSE_DELETE' })}
        onConfirm={handleDelete}
      />

      {canCreate && !viewingMember && !dialogOpen && (
        <button
          type="button"
          onClick={handleOpenCreate}
          aria-label="Add Staff"
          aria-hidden={!showFab}
          tabIndex={showFab ? 0 : -1}
          className={`fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))] right-5 z-40 sm:hidden inline-flex items-center gap-1.5 h-11 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-5 text-xs font-semibold shadow-lg transition-all duration-200 cursor-pointer ${
            showFab
              ? "translate-y-0 opacity-100 pointer-events-auto"
              : "translate-y-4 opacity-0 pointer-events-none"
          }`}
        >
          <Plus className="size-4" strokeWidth={2.5} />
          Add Staff
        </button>
      )}
      <EntityTrashDialog
        resource="staff"
        open={trashOpen}
        onOpenChange={setTrashOpen}
        onRestored={() => {
          void refetchStaff();
        }}
      />
    </>
  );
}
