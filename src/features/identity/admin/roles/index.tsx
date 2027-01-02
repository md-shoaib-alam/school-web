"use client";

import { useReducer, useMemo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  useCustomRoles, 
  useRoleDirectory,
  useCreateCustomRole, 
  useUpdateCustomRole, 
  useDeleteCustomRole, 
  useAssignRoleToUser 
} from "@/lib/graphql/hooks";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, RotateCcw, Shield, LayoutGrid, List, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePillSlider } from "@/lib/pill-slider";
import { toast } from "sonner";
import { useAppStore } from "@/store/use-app-store";

// Sub-components
import { RoleCard } from "./RoleCard";
import { RoleTable } from "./RoleTable";
import { RoleDialog } from "./RoleDialog";
import { AssignRoleDialog } from "./AssignRoleDialog";

// Types & Constants
import type { RoleRecord } from "./types";
import { RoleSkeleton } from "./RoleSkeleton";

type State = {
  viewMode: 'grid' | 'table';
  dialogOpen: boolean;
  editingRole: RoleRecord | null;
  saving: boolean;
  assignOpen: boolean;
  activeRole: RoleRecord | null;
  assigningLoading: string | null;
  searchQuery: string;
  name: string;
  description: string;
  color: string;
  permissions: Record<string, string[]>;
};

type Action =
  | { type: 'SET_VIEW_MODE'; payload: 'grid' | 'table' }
  | { type: 'SET_DIALOG_OPEN'; payload: boolean }
  | { type: 'OPEN_CREATE_DIALOG' }
  | { type: 'OPEN_EDIT_DIALOG'; payload: RoleRecord }
  | { type: 'SET_SAVING'; payload: boolean }
  | { type: 'OPEN_ASSIGN_DIALOG'; payload: RoleRecord }
  | { type: 'SET_ASSIGN_OPEN'; payload: boolean }
  | { type: 'SET_ASSIGNING_LOADING'; payload: string | null }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_FORM'; payload: Partial<Pick<State, 'name' | 'description' | 'color' | 'permissions'>> };

const initialState: State = {
  viewMode: 'grid',
  dialogOpen: false,
  editingRole: null,
  saving: false,
  assignOpen: false,
  activeRole: null,
  assigningLoading: null,
  searchQuery: "",
  name: "",
  description: "",
  color: "#3b82f6",
  permissions: {},
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_VIEW_MODE': return { ...state, viewMode: action.payload };
    case 'SET_DIALOG_OPEN': return { ...state, dialogOpen: action.payload };
    case 'OPEN_CREATE_DIALOG':
      return {
        ...state,
        editingRole: null,
        name: "",
        description: "",
        color: "#3b82f6",
        permissions: {},
        dialogOpen: true
      };
    case 'OPEN_EDIT_DIALOG': {
      const role = action.payload;
      let perms = {};
      if (typeof role.permissions === 'string') {
        try {
          if (role.permissions !== "[object Object]") {
            perms = JSON.parse(role.permissions || "{}");
          }
        } catch (e) {
          console.error("Malformed permissions JSON:", e);
        }
      } else {
        perms = role.permissions || {};
      }
      return {
        ...state,
        editingRole: role,
        name: role.name,
        description: role.description || "",
        color: role.color || "#10b981",
        permissions: perms,
        dialogOpen: true
      };
    }
    case 'SET_SAVING': return { ...state, saving: action.payload };
    case 'OPEN_ASSIGN_DIALOG':
      return { ...state, activeRole: action.payload, assignOpen: true, searchQuery: "" };
    case 'SET_ASSIGN_OPEN': return { ...state, assignOpen: action.payload };
    case 'SET_ASSIGNING_LOADING': return { ...state, assigningLoading: action.payload };
    case 'SET_SEARCH_QUERY': return { ...state, searchQuery: action.payload };
    case 'SET_FORM': return { ...state, ...action.payload };
    default: return state;
  }
}

export function AdminRoles() {
  const currentTenantId = useAppStore(store => store.currentTenantId);
  const router = useRouter();
  const { slug } = useParams<{ slug: string }>();
  const [roleFilter, setRoleFilter] = useState("");
  
  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    viewMode, dialogOpen, editingRole, saving, assignOpen, activeRole,
    assigningLoading, searchQuery, name, description, color, permissions
  } = state;

  const viewBoxRef = useRef<HTMLDivElement>(null);
  const viewActivePillRef = useRef<HTMLDivElement>(null);
  const viewHoverPillRef = useRef<HTMLDivElement>(null);
  const viewHoveredRef = useRef<HTMLElement | null>(null);
  const placeViewPill = usePillSlider(viewBoxRef);

  useLayoutEffect(() => {
    const box = viewBoxRef.current;
    if (!box || (box.offsetWidth === 0 && box.offsetHeight === 0)) return;
    const activeEl = box.querySelector<HTMLElement>("[data-nav][data-active='true']");
    placeViewPill(viewActivePillRef.current, activeEl);
    placeViewPill(
      viewHoverPillRef.current,
      viewHoveredRef.current && !viewHoveredRef.current.dataset.active ? viewHoveredRef.current : null
    );
  }, [viewMode]);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const box = viewBoxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      if (box.offsetWidth === 0 && box.offsetHeight === 0) return;
      placeViewPill(
        viewActivePillRef.current,
        box.querySelector<HTMLElement>("[data-nav][data-active='true']"),
        true
      );
      placeViewPill(
        viewHoverPillRef.current,
        viewHoveredRef.current && !viewHoveredRef.current.dataset.active ? viewHoveredRef.current : null,
        true
      );
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // --- Queries ---
  const { 
    data: roles = [], 
    isLoading: loading, 
    refetch: fetchRoles 
  } = useCustomRoles(currentTenantId || "");

  const { 
    data: staffResponse, 
    refetch: refetchStaff,
    isLoading: assignLoading
  } = useRoleDirectory(currentTenantId || undefined);

  const allStaff = useMemo(() => staffResponse?.staff ?? [], [staffResponse]);
  const staffCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const member of allStaff) {
      const id = member.customRole?.id;
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    return counts;
  }, [allStaff]);

  // --- Mutations ---
  const { mutateAsync: createRole } = useCreateCustomRole();
  const { mutateAsync: updateRole } = useUpdateCustomRole();
  const { mutateAsync: deleteRole } = useDeleteCustomRole();
  const { mutateAsync: assignRoleMut } = useAssignRoleToUser();

  // Load view mode preference
  useEffect(() => {
    const saved = localStorage.getItem('roles_view_mode') as 'grid' | 'table';
    if (saved) dispatch({ type: 'SET_VIEW_MODE', payload: saved });
  }, []);

  // Save view mode preference
  const toggleView = (mode: 'grid' | 'table') => {
    dispatch({ type: 'SET_VIEW_MODE', payload: mode });
    localStorage.setItem('roles_view_mode', mode);
  };

  // Filtered roles based on search bar
  const displayedRoles = useMemo(() => {
    if (!roleFilter.trim()) return roles;
    const q = roleFilter.toLowerCase();
    return roles.filter((r) => 
      r.name.toLowerCase().includes(q) || 
      (r.description && r.description.toLowerCase().includes(q))
    );
  }, [roles, roleFilter]);

  // Computed lists for assignment
  const { assignedUsers, availableUsers } = useMemo(() => {
    if (!activeRole) return { assignedUsers: [], availableUsers: [] };
    const assigned = allStaff.filter(u => u.customRole?.id === activeRole.id);
    const available = allStaff.filter(u => u.customRole?.id !== activeRole.id);
    return { assignedUsers: assigned, availableUsers: available };
  }, [allStaff, activeRole]);

  // --- Handlers ---
  const handleAssignChange = async (userId: string, targetRoleId: string | null) => {
    if (!currentTenantId) return;
    dispatch({ type: 'SET_ASSIGNING_LOADING', payload: userId });
    try {
      await assignRoleMut({
        userId,
        roleId: targetRoleId,
        tenantId: currentTenantId,
      });
      refetchStaff();
      fetchRoles();
    } catch (err: any) {
      toast.error(err.message || "Assignment failed");
    } finally {
      dispatch({ type: 'SET_ASSIGNING_LOADING', payload: null });
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Role name is required");
      return;
    }
    dispatch({ type: 'SET_SAVING', payload: true });
    try {
      if (editingRole) {
        await updateRole({
          id: editingRole.id,
          name,
          description,
          color,
          permissions,
        });
      } else {
        await createRole({
          tenantId: currentTenantId!,
          name,
          description,
          color,
          permissions,
        });
      }
      toast.success(`Role "${name}" ${editingRole ? "updated" : "created"} successfully`);
      dispatch({ type: 'SET_DIALOG_OPEN', payload: false });
      fetchRoles();
    } catch (err: any) {
      toast.error(err.message || "Failed to save role");
    } finally {
      dispatch({ type: 'SET_SAVING', payload: false });
    }
  };

  const handleDeleteRole = async (id: string) => {
    try {
      await deleteRole(id);
      toast.success("Role deleted successfully");
      fetchRoles();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete role");
    }
  };

  const filteredAvailable = availableUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // --- Rendering ---
  if (loading) {
    return <RoleSkeleton />;
  }

  return (
    <div className="space-y-4 sm:space-y-5 max-w-7xl mx-auto pb-8">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
            <span className="grid size-4 place-items-center text-brand dark:text-blue-400">
              <Shield className="size-3.5" />
            </span>
            <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
              Roles &amp; Permissions
            </h1>
            <span className="inline-flex items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 px-2 py-0.5 text-[10.5px] font-semibold tabular-nums leading-none">
              {roles.length}
            </span>
          </div>

          <Button
            onClick={() => router.push(`/${slug}/roles/create`)}
            className="sm:hidden bg-brand hover:bg-brand/90 text-white text-xs font-semibold h-9 px-3.5 rounded-full gap-1.5 shadow-xs transition-all shrink-0 cursor-pointer"
          >
            <Plus className="size-3.5 stroke-[2.5]" />
            <span>Create Role</span>
          </Button>
        </div>

        <div className="flex items-center gap-2 flex-nowrap">
          {/* Search roles */}
          <div className="relative flex-1 sm:w-60 lg:w-64 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search roles..."
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="pl-9 pr-8 h-9 text-xs rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 shadow-2xs focus-visible:ring-0 focus-visible:border-brand dark:focus-visible:border-brand"
            />
            {roleFilter && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setRoleFilter("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 size-5 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="size-3" strokeWidth={2.5} />
              </button>
            )}
          </div>

          {/* View mode toggle */}
          <div
            ref={viewBoxRef}
            className="relative inline-flex items-center p-1 gap-0.5 h-9 bg-white dark:bg-zinc-900 rounded-full border border-slate-200/90 dark:border-zinc-800 shadow-2xs shrink-0 select-none"
            onPointerOver={(event) => {
              const target = (event.target as HTMLElement).closest<HTMLElement>("[data-nav]");
              viewHoveredRef.current = target ?? null;
              placeViewPill(
                viewHoverPillRef.current,
                target && !target.dataset.active ? target : null
              );
            }}
            onPointerLeave={() => {
              viewHoveredRef.current = null;
              placeViewPill(viewHoverPillRef.current, null);
            }}
          >
            <div
              ref={viewHoverPillRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-slate-100 dark:bg-zinc-800 opacity-0 will-change-transform"
            />
            <div
              ref={viewActivePillRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-brand/10 dark:bg-brand/20 opacity-0 will-change-transform"
            />
            <button
              type="button"
              data-nav=""
              data-active={viewMode === 'grid' ? "true" : undefined}
              aria-pressed={viewMode === 'grid'}
              onClick={() => toggleView('grid')}
              className={cn(
                "relative z-10 inline-flex items-center justify-center gap-1.5 h-full px-2.5 sm:px-3 text-xs leading-none rounded-full transition-colors cursor-pointer",
                viewMode === 'grid'
                  ? "text-brand dark:text-blue-300 font-semibold"
                  : "text-slate-600 dark:text-zinc-400 hover:text-foreground font-medium"
              )}
            >
              <LayoutGrid className="size-3.5 shrink-0" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              data-nav=""
              data-active={viewMode === 'table' ? "true" : undefined}
              aria-pressed={viewMode === 'table'}
              onClick={() => toggleView('table')}
              className={cn(
                "relative z-10 inline-flex items-center justify-center gap-1.5 h-full px-2.5 sm:px-3 text-xs leading-none rounded-full transition-colors cursor-pointer",
                viewMode === 'table'
                  ? "text-brand dark:text-blue-300 font-semibold"
                  : "text-slate-600 dark:text-zinc-400 hover:text-foreground font-medium"
              )}
            >
              <List className="size-3.5 shrink-0" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          {/* Create Role Button (Desktop) */}
          <Button
            onClick={() => router.push(`/${slug}/roles/create`)}
            className="hidden sm:inline-flex bg-brand hover:bg-brand/90 text-white text-xs font-semibold h-9 px-4 rounded-full gap-1.5 shadow-xs transition-all shrink-0 cursor-pointer"
          >
            <Plus className="size-3.5 stroke-[2.5]" />
            <span>Create Role</span>
          </Button>
        </div>
      </div>

      {/* Roles Display */}
      {displayedRoles.length === 0 ? (
        <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
          <CardContent className="flex flex-col items-center justify-center px-6 py-16 sm:py-20 text-center">
            <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
              <Shield className="size-6" />
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-foreground tracking-tight">
              {roleFilter ? "No matching roles" : "No custom roles yet"}
            </h3>
            <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {roleFilter
                ? `No roles match "${roleFilter}". Try a different search term or clear your filter.`
                : "Create custom roles to control what staff members can view and manage across your school."}
            </p>
            <div className="mt-6">
              {roleFilter ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRoleFilter("")}
                  className="h-9 rounded-full px-4 text-xs font-semibold gap-1.5 border-slate-200/90 dark:border-zinc-700 cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  Clear search
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => router.push(`/${slug}/roles/create`)}
                  className="bg-brand hover:bg-brand/90 text-brand-foreground text-xs font-semibold h-9 px-4 rounded-full gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  Create Role
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedRoles.map((role: RoleRecord) => {
            const count = staffCounts.get(role.id) ?? 0;
            return (
              <RoleCard
                key={role.id}
                role={{ ...role, userCount: count }}
                onEdit={(r) => router.push(`/${slug}/roles/${encodeURIComponent(r.id)}/edit`)}
                onAssign={(r) => dispatch({ type: 'OPEN_ASSIGN_DIALOG', payload: r })}
                onDelete={handleDeleteRole}
              />
            );
          })}
        </div>
      ) : (
        <RoleTable 
          roles={displayedRoles.map(role => ({
            ...role,
            userCount: staffCounts.get(role.id) ?? 0
          }))}
          allStaff={allStaff}
          onEdit={(r) => router.push(`/${slug}/roles/${encodeURIComponent(r.id)}/edit`)}
          onAssign={(r) => dispatch({ type: 'OPEN_ASSIGN_DIALOG', payload: r })}
          onDelete={handleDeleteRole}
        />
      )}

      {/* 4. Redesigned Create / Edit Role Modal */}
      <RoleDialog
        open={dialogOpen}
        onOpenChange={(v) => dispatch({ type: 'SET_DIALOG_OPEN', payload: v })}
        editingRole={editingRole}
        name={name}
        setName={(v) => dispatch({ type: 'SET_FORM', payload: { name: v } })}
        description={description}
        setDescription={(v) => dispatch({ type: 'SET_FORM', payload: { description: v } })}
        color={color}
        setColor={(v) => dispatch({ type: 'SET_FORM', payload: { color: v } })}
        permissions={permissions}
        setPermissions={(v) => dispatch({ type: 'SET_FORM', payload: { permissions: v } })}
        saving={saving}
        onSave={handleSave}
      />

      {/* 5. Assign Staff Dialog */}
      <AssignRoleDialog
        open={assignOpen}
        onOpenChange={(v) => dispatch({ type: 'SET_ASSIGN_OPEN', payload: v })}
        activeRole={activeRole}
        loading={assignLoading}
        assignedUsers={assignedUsers}
        filteredAvailable={filteredAvailable}
        searchQuery={searchQuery}
        setSearchQuery={(v) => dispatch({ type: 'SET_SEARCH_QUERY', payload: v })}
        assigningLoading={assigningLoading}
        onAssignChange={handleAssignChange}
      />
    </div>
  );
}
