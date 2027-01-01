"use client";

import { useRosterSearch } from "@/hooks/use-url-search";
import { useMemo, useReducer, useState } from "react";
import { SchoolDetail } from "../school-detail";
import {
  useTenants,
  useCreateTenant,
  useUpdateTenant,
  useDeleteTenant,
  useRestoreTenant,
  useToggleTenantStatus,
  useCreateUser,
} from "@/lib/graphql/hooks";
import { useModulePermissions } from "@/features/identity/hooks/use-permissions";
import { toast } from "sonner";
import { UndoActionButton } from "@/lib/undo-delete";

// Sub-components
import { TenantStats } from "./TenantStats";
import { TenantFilters } from "./TenantFilters";
import { TenantTable } from "./TenantTable";
import { TenantDialogs } from "./TenantDialogs";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Building2, CheckCircle2, Plus } from "lucide-react";
import {
  Tenant,
  ITEMS_PER_PAGE
} from "./types";
import { tenantsReducer, initialState } from "./reducer";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function SuperAdminTenants() {
  const { canCreate, canEdit, canDelete } = useModulePermissions("tenants");
  const [state, dispatch] = useReducer(tenantsReducer, initialState);

  const router = useRouter();
  const { search, setSearch, currentPage, updateUrlParams } = useRosterSearch();
  const {
    planFilter,
    statusFilter,
    viewMode,
    formDialogOpen,
    deleteDialogOpen,
    adminModalOpen,
    selectedTenant,
    editingTenant,
    viewingTenant,
    deletingTenant,
    targetTenantForAdmin,
    formData,
    submitting,
    autoSlug,
    adminFormData,
    showAdminPassword,
  } = state;

  // -- GraphQL Hooks --
  const { data: tenantsData, isLoading: loading } = useTenants({
    status: statusFilter !== "all" ? statusFilter : undefined,
    plan: planFilter !== "all" ? planFilter : undefined,
    search: search || undefined,
    page: currentPage,
    limit: ITEMS_PER_PAGE,
  });
  
  const tenants = (tenantsData?.tenants ?? []) as Tenant[];
  const totalPages = tenantsData?.totalPages ?? 1;

  const createTenant = useCreateTenant();
  const updateTenant = useUpdateTenant();
  const deleteTenant = useDeleteTenant();
  const restoreTenant = useRestoreTenant();
  const toggleTenantStatus = useToggleTenantStatus();
  const createUser = useCreateUser();

  // Status toggle confirmation state
  const [pendingStatusTenant, setPendingStatusTenant] = useState<Tenant | null>(null);
  const [sortBy, setSortBy] = useState<string>("newest");

  // Sorted tenants list
  const sortedTenants = useMemo(() => {
    const list = [...tenants];
    if (sortBy === "oldest") {
      return list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }
    if (sortBy === "name_asc") {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "students_desc") {
      return list.sort((a, b) => (b.studentCount || 0) - (a.studentCount || 0));
    }
    // Default newest
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [tenants, sortBy]);

  // -- Computed Stats --
  const stats = useMemo(() => {
    if (tenantsData?.stats) {
      return tenantsData.stats;
    }
    return {
      total: tenantsData?.total || 0,
      active: 0,
      trial: 0,
      suspended: 0,
    };
  }, [tenantsData]);

  // -- Helpers --
  const generateSlug = (name: string) => {
    return name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  };

  // -- Handlers --
  const handleNameChange = (name: string) => {
    dispatch({
      type: "SET_FORM_DATA",
      data: {
        name,
        ...(autoSlug ? { slug: generateSlug(name) } : {}),
      }
    });
  };

  const handleOpenAddDialog = () => {
    dispatch({ type: "SET_EDITING_TENANT", tenant: null });
    dispatch({ type: "RESET_FORM_DATA" });
    dispatch({ type: "SET_AUTO_SLUG", autoSlug: true });
    dispatch({ type: "SET_FORM_DIALOG_OPEN", open: true });
  };

  const handleOpenAddAdmin = (tenant: Tenant) => {
    dispatch({ type: "SET_TARGET_TENANT_FOR_ADMIN", tenant });
    dispatch({ type: "SET_ADMIN_FORM_DATA", data: { name: "", email: "", phone: "", password: "" } });
    dispatch({ type: "SET_ADMIN_MODAL_OPEN", open: true });
  };

  const handleOpenEditDialog = (tenant: Tenant) => {
    dispatch({
      type: "SET_EDITING_TENANT",
      tenant,
      formData: {
        name: tenant.name,
        slug: tenant.slug,
        logo: tenant.logo || "",
        email: tenant.email || "",
        phone: tenant.phone || "",
        address: tenant.address || "",
        website: tenant.website || "",
        plan: tenant.plan,
        maxStudents: tenant.maxStudents,
        maxTeachers: tenant.maxTeachers,
        maxParents: tenant.maxParents,
        maxClasses: tenant.maxClasses,
        status: tenant.status,
      }
    });

    dispatch({ type: "SET_AUTO_SLUG", autoSlug: false });
    dispatch({ type: "SET_FORM_DIALOG_OPEN", open: true });
  };

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.slug.trim()) return;
    dispatch({ type: "SET_SUBMITTING", submitting: true });
    try {
      if (editingTenant) {
        await updateTenant.mutateAsync({ id: editingTenant.id, data: formData as any });
      } else {
        await createTenant.mutateAsync(formData);
      }
      dispatch({ type: "SET_FORM_DIALOG_OPEN", open: false });
    } finally {
      dispatch({ type: "SET_SUBMITTING", submitting: false });
    }
  };

  const handleToggleStatus = async () => {
    if (!pendingStatusTenant) return;
    const target = pendingStatusTenant;
    const previousStatus = target.status;
    const newStatus = previousStatus === "active" ? "suspended" : "active";
    await toggleTenantStatus.mutateAsync({ id: target.id, status: newStatus });
    setPendingStatusTenant(null);
    const toastId = toast(
      newStatus === "suspended" ? `${target.name} suspended` : `${target.name} activated`,
      {
        description:
          newStatus === "suspended"
            ? "All users are blocked from signing in."
            : "Access has been restored for all users.",
        duration: 5000,
        action: (
          <UndoActionButton
            duration={5000}
            onUndo={() => {
              toast.dismiss(toastId);
              toggleTenantStatus.mutate({ id: target.id, status: previousStatus });
            }}
          />
        ),
      }
    );
  };

  const onRequestToggleStatus = (tenant: Tenant) => {
    setPendingStatusTenant(tenant);
  };

  const handleDelete = async () => {
    if (!deletingTenant) return;
    const target = deletingTenant;
    await deleteTenant.mutateAsync(target.id);
    dispatch({ type: "SET_DELETE_DIALOG_OPEN", open: false });
    dispatch({ type: "SET_DELETING_TENANT", tenant: null });
    const toastId = toast(`${target.name} moved to bin`, {
      description: "You can restore it now or from Deleted Schools.",
      duration: 5000,
      action: (
        <UndoActionButton
          duration={5000}
          onUndo={() => {
            toast.dismiss(toastId);
            restoreTenant.mutate(target.id);
          }}
        />
      ),
    });
  };

  const handleCreateAdmin = async () => {
    if (!targetTenantForAdmin || !adminFormData.name || !adminFormData.email || !adminFormData.password) return;
    dispatch({ type: "SET_SUBMITTING", submitting: true });
    try {
      await createUser.mutateAsync({
        ...adminFormData,
        role: "admin",
        tenantId: targetTenantForAdmin.id,
      });
      toast.success('Admin account created successfully');
      dispatch({ type: "SET_ADMIN_MODAL_OPEN", open: false });
    } catch (error: any) {
      toast.error(error?.message || 'Failed to create admin account');
    } finally {
      dispatch({ type: "SET_SUBMITTING", submitting: false });
    }
  };

  // -- Layout Switch --
  if (selectedTenant) {
    return (
      <SchoolDetail
        tenantId={selectedTenant.id}
        tenantName={selectedTenant.name}
        tenantSlug={selectedTenant.slug}
        tenantPlan={selectedTenant.plan}
        onBack={() => dispatch({ type: "SET_SELECTED_TENANT", tenant: null })}
      />
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Compact Pill Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex h-9 min-w-0 items-center gap-1.5 sm:gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 sm:px-3.5 shadow-2xs">
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
            <Building2 className="size-3.5" />
          </span>
          <h1 className="text-[12.5px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 truncate">
            School Management
          </h1>
          <span className="inline-flex shrink-0 items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] px-2 py-0.5 text-[10.5px] font-semibold tabular-nums leading-none">
            {stats.total}
          </span>
        </div>

        {canCreate && (
          <Button
            className="bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold h-9 px-3 sm:px-4 rounded-full gap-1.5 shadow-xs transition-all shrink-0 cursor-pointer"
            onClick={handleOpenAddDialog}
          >
            <Plus className="size-3.5 stroke-[2.5]" />
            <span className="sm:hidden">Add</span>
            <span className="hidden sm:inline">Add School</span>
          </Button>
        )}
      </div>

      <TenantStats stats={stats} />
      
      <TenantFilters 
        search={search}
        onSearchChange={setSearch}
        planFilter={planFilter}
        onPlanFilterChange={(v) => {
          dispatch({ type: "SET_PLAN_FILTER", filter: v });
          updateUrlParams(1);
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={(v) => {
          dispatch({ type: "SET_STATUS_FILTER", filter: v });
          updateUrlParams(1);
        }}
        viewMode={viewMode}
        onViewModeChange={(v) => dispatch({ type: "SET_VIEW_MODE", mode: v })}
        sortBy={sortBy}
        onSortChange={(s) => setSortBy(s)}
      />

      <TenantTable 
        tenants={sortedTenants}
        loading={loading}
        viewMode={viewMode}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={updateUrlParams}
        onView={(t) => dispatch({ type: "SET_VIEWING_TENANT", tenant: t })} 
        onEdit={handleOpenEditDialog}
        onToggleStatus={onRequestToggleStatus}
        onDelete={(t) => {
          dispatch({ type: "SET_DELETING_TENANT", tenant: t });
          dispatch({ type: "SET_DELETE_DIALOG_OPEN", open: true });
        }}
        onManageData={(t) => dispatch({ type: "SET_SELECTED_TENANT", tenant: t })} 
        onAddAdmin={handleOpenAddAdmin}
        onIntegrations={(t) => router.push(`/integrations?school=${encodeURIComponent(t.slug || t.id)}`)}
      />

      <TenantDialogs 
        formOpen={formDialogOpen}
        onFormOpenChange={(v) => dispatch({ type: "SET_FORM_DIALOG_OPEN", open: v })}
        editingTenant={editingTenant}
        formData={formData}
        setFormData={(data) => {
           if (typeof data === 'function') {
             dispatch({ type: "SET_FORM_DATA", data: (data as any)(formData) });
           } else {
             dispatch({ type: "SET_FORM_DATA", data });
           }
        }}
        autoSlug={autoSlug}
        setAutoSlug={(v) => dispatch({ type: "SET_AUTO_SLUG", autoSlug: v })}
        onNameChange={handleNameChange}
        onSubmit={handleSubmit}
        submitting={submitting}
        
        detailOpen={!!viewingTenant}
        onDetailOpenChange={(open) => !open && dispatch({ type: "SET_VIEWING_TENANT", tenant: null })}
        viewingTenant={viewingTenant}
        onEditClick={handleOpenEditDialog}
        onDeleteClick={(tenant) => {
          dispatch({ type: "SET_VIEWING_TENANT", tenant: null });
          dispatch({ type: "SET_DELETING_TENANT", tenant });
          dispatch({ type: "SET_DELETE_DIALOG_OPEN", open: true });
        }}

        deleteOpen={deleteDialogOpen}
        onDeleteOpenChange={(v) => dispatch({ type: "SET_DELETE_DIALOG_OPEN", open: v })}
        deletingTenant={deletingTenant}
        onDeleteConfirm={handleDelete}

        adminOpen={adminModalOpen}
        onAdminOpenChange={(v) => dispatch({ type: "SET_ADMIN_MODAL_OPEN", open: v })}
        targetTenant={targetTenantForAdmin}
        adminFormData={adminFormData}
        setAdminFormData={(data) => {
          if (typeof data === 'function') {
            dispatch({ type: "SET_ADMIN_FORM_DATA", data: (data as any)(adminFormData) });
          } else {
            dispatch({ type: "SET_ADMIN_FORM_DATA", data });
          }
        }}
        showAdminPassword={showAdminPassword}
        setShowAdminPassword={(v) => dispatch({ type: "SET_SHOW_ADMIN_PASSWORD", show: v })}
        onCreateAdmin={handleCreateAdmin}
      />

      {/* Status Toggle Confirmation */}
      <AlertDialog open={!!pendingStatusTenant} onOpenChange={(open) => !open && setPendingStatusTenant(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div
                className={
                  pendingStatusTenant?.status === "active"
                    ? "size-10 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0"
                    : "size-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0"
                }
              >
                {pendingStatusTenant?.status === "active" ? (
                  <AlertTriangle className="size-5" />
                ) : (
                  <CheckCircle2 className="size-5" />
                )}
              </div>
              <AlertDialogTitle>
                {pendingStatusTenant?.status === "active" ? "Suspend this school?" : "Activate this school?"}
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription>
              {pendingStatusTenant?.status === "active" ? (
                <>
                  Suspending immediately blocks all users of{" "}
                  <strong className="font-semibold text-foreground">{pendingStatusTenant?.name}</strong>{" "}
                  from signing in until reactivated.
                </>
              ) : (
                <>
                  This reactivates{" "}
                  <strong className="font-semibold text-foreground">{pendingStatusTenant?.name}</strong>{" "}
                  and restores access for all of its users.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingStatusTenant(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleToggleStatus(); }}
              className={
                pendingStatusTenant?.status === "active"
                  ? "bg-rose-600 text-white hover:bg-rose-700 border-none"
                  : "bg-brand text-white hover:bg-brand/90 border-none"
              }
            >
              {pendingStatusTenant?.status === "active" ? "Suspend" : "Activate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
