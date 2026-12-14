"use client";

import { useReducer, useMemo, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  useCustomRoles, 
  useStaff, 
  useCreateCustomRole, 
  useUpdateCustomRole, 
  useDeleteCustomRole, 
  useAssignRoleToUser 
} from "@/lib/graphql/hooks";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Shield, LayoutGrid, List, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAppStore } from "@/store/use-app-store";

// Sub-components
import { RoleCard } from "./roles/RoleCard";
import { RoleTable } from "./roles/RoleTable";
import { RoleDialog } from "./roles/RoleDialog";
import { AssignRoleDialog } from "./roles/AssignRoleDialog";

// Types & Constants
import type { RoleRecord } from "./roles/types";
import { RoleSkeleton } from "./roles/RoleSkeleton";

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
  const { currentTenantId } = useAppStore();
  const router = useRouter();
  const { slug } = useParams<{ slug: string }>();
  const [roleFilter, setRoleFilter] = useState("");
  
  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    viewMode, dialogOpen, editingRole, saving, assignOpen, activeRole,
    assigningLoading, searchQuery, name, description, color, permissions
  } = state;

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
  } = useStaff(currentTenantId || "", "staff", undefined, 1, 1000);

  const allStaff = staffResponse?.staff || [];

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
            <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
              <Shield className="size-3.5" />
            </span>
            <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
              Roles &amp; Permissions
            </h1>
            <span className="inline-flex items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] px-2 py-0.5 text-[10.5px] font-semibold tabular-nums leading-none">
              {roles.length}
            </span>
          </div>

          <Button
            onClick={() => router.push(`/${slug}/roles/create`)}
            className="sm:hidden bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold h-9 px-3.5 rounded-full gap-1.5 shadow-xs transition-all shrink-0 cursor-pointer"
          >
            <Plus className="size-3.5 stroke-[2.5]" />
            <span>Create Role</span>
          </Button>
        </div>

        <div className="flex items-center gap-2 flex-nowrap">
          {/* Search roles */}
          <div className="relative flex-1 sm:w-56 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search roles..."
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="pl-9 pr-8 h-9 text-xs rounded-full bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 shadow-2xs"
            />
            {roleFilter && (
              <button
                type="button"
                onClick={() => setRoleFilter("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* View mode toggle */}
          <div className="inline-flex items-center p-0.5 h-9 bg-slate-100/90 dark:bg-zinc-800/80 rounded-full border border-slate-200/70 dark:border-zinc-700/70 shrink-0">
            <button
              type="button"
              onClick={() => toggleView('grid')}
              className={cn(
                "inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 text-xs font-medium rounded-full transition-all cursor-pointer",
                viewMode === 'grid'
                  ? "bg-white dark:bg-zinc-900 text-[#0F766E] dark:text-[#2DD4BF] shadow-2xs font-semibold"
                  : "text-slate-600 dark:text-zinc-400 hover:text-foreground"
              )}
            >
              <LayoutGrid className="size-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => toggleView('table')}
              className={cn(
                "inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 text-xs font-medium rounded-full transition-all cursor-pointer",
                viewMode === 'table'
                  ? "bg-white dark:bg-zinc-900 text-[#0F766E] dark:text-[#2DD4BF] shadow-2xs font-semibold"
                  : "text-slate-600 dark:text-zinc-400 hover:text-foreground"
              )}
            >
              <List className="size-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          {/* Create Role Button (Desktop) */}
          <Button
            onClick={() => router.push(`/${slug}/roles/create`)}
            className="hidden sm:inline-flex bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold h-9 px-4 rounded-full gap-1.5 shadow-xs transition-all shrink-0 cursor-pointer"
          >
            <Plus className="size-3.5 stroke-[2.5]" />
            <span>Create Role</span>
          </Button>
        </div>
      </div>

      {/* Roles Display */}
      {displayedRoles.length === 0 ? (
        <Card className="border-dashed rounded-2xl bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800">
          <CardContent className="flex flex-col items-center justify-center py-14 text-muted-foreground">
            <div className="size-11 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center mb-3">
              <Shield className="size-5" />
            </div>
            <p className="text-sm font-bold text-foreground">
              {roleFilter ? "No matching roles found" : "No custom roles yet"}
            </p>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs text-center">
              {roleFilter
                ? `No roles match "${roleFilter}".`
                : "Create a role to manage staff access."}
            </p>
            {!roleFilter && (
              <Button
                onClick={() => router.push(`/${slug}/roles/create`)}
                className="mt-4 bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold h-9 px-4 rounded-full shadow-xs cursor-pointer"
              >
                <Plus className="size-3.5 mr-1.5" /> Create Role
              </Button>
            )}
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedRoles.map((role: RoleRecord) => {
            const count = allStaff.filter(u => u.customRole?.id === role.id).length;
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
            userCount: allStaff.filter(u => u.customRole?.id === role.id).length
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
