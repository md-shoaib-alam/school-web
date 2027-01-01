"use client";

import { useUrlSearch } from "@/hooks/use-url-search";
import { useState } from "react";
import { useTenants, useUpdateTenant } from "@/lib/graphql/hooks";
import { toast } from "sonner";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { Skeleton } from "@/components/ui/skeleton";

// Modular sub-components
import { SubscriptionHero } from "./SubscriptionHero";
import { SubscriptionStats } from "./SubscriptionStats";
import { SubscriptionFilters } from "./SubscriptionFilters";
import { SchoolCard } from "./SchoolCard";
import { SchoolTable } from "./SchoolTable";
import { ManageSubscriptionModal } from "./ManageSubscriptionModal";
import { TenantSubscription } from "./types";

const ITEMS_PER_PAGE = 10;

export function SuperAdminSchoolSubscriptions() {
  const [search, setSearch] = useUrlSearch();
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [showStatsOnMobile, setShowStatsOnMobile] = useState(false);
  const [editingTenant, setEditingTenant] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: tenantsData, isLoading, isError, refetch } = useTenants({
    search: search || undefined,
    plan: planFilter,
    status: statusFilter,
    page: currentPage,
    limit: ITEMS_PER_PAGE,
  });

  const updateTenant = useUpdateTenant();

  const handleEdit = (tenant: any) => {
    setEditingTenant({
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug || "",
      logo: tenant.logo || null,
      address: tenant.address || "Address unavailable",
      plan: tenant.plan,
      startDate: tenant.startDate || tenant.createdAt || "",
      endDate: tenant.endDate || "",
      maxStudents: tenant.maxStudents,
      maxTeachers: tenant.maxTeachers,
      maxParents: tenant.maxParents,
      maxClasses: tenant.maxClasses,
      status: tenant.status,
      studentCount: tenant.studentCount ?? 0,
      teacherCount: tenant.teacherCount ?? 0,
      parentCount: tenant.parentCount ?? 0,
    });
    setIsDialogOpen(true);
  };

  const [isConfirmUpdateOpen, setIsConfirmUpdateOpen] = useState(false);
  const [isConfirmCancelOpen, setIsConfirmCancelOpen] = useState(false);
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  const handleUpdate = async () => {
    const limits = [editingTenant.maxStudents, editingTenant.maxTeachers, editingTenant.maxParents, editingTenant.maxClasses];
    if (limits.some(n => n === "" || n == null || !Number.isInteger(Number(n)) || n < 0 || n > 2147483647)) {
      toast.error("Enter a non-negative whole number for each limit");
      setIsConfirmUpdateOpen(false);
      return;
    }
    setIsSubmittingAction(true);
    try {
      const payload = {
        plan: editingTenant.plan,
        status: editingTenant.status,
        maxStudents: Number(editingTenant.maxStudents) || 0,
        maxTeachers: Number(editingTenant.maxTeachers) || 0,
        maxParents: Number(editingTenant.maxParents) || 0,
        maxClasses: Number(editingTenant.maxClasses) || 0,
        endDate: editingTenant.endDate || "",
      };

      await updateTenant.mutateAsync({
        id: editingTenant.id,
        data: payload,
      });

      setIsConfirmUpdateOpen(false);
      setIsDialogOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Failed to update subscription");
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handleConfirmCancelSubscription = async () => {
    setIsSubmittingAction(true);
    try {
      await updateTenant.mutateAsync({
        id: editingTenant.id,
        data: { status: "suspended" },
      });
      toast.success("Subscription has been suspended");
      setIsConfirmCancelOpen(false);
      setIsDialogOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Failed to cancel subscription");
    } finally {
      setIsSubmittingAction(false);
    }
  };

  if (isError) return <div className="p-6 text-center">
    <p>Could not load school subscriptions.</p>
    <button className="mt-3 text-brand" onClick={() => refetch()}>Retry</button>
  </div>;

  const totalSchools = tenantsData?.stats?.total ?? 0;
  const activeLicenses = (tenantsData?.stats?.active ?? 0) + (tenantsData?.stats?.trial ?? 0);
  const expiringSoon = tenantsData?.stats?.expiring ?? 0;
  const totalStudents = tenantsData?.stats?.students ?? 0;
  const filteredTenants: TenantSubscription[] = tenantsData?.tenants ?? [];

  return (
    <div className="space-y-5 pb-10">
      {/* 1. Hero Banner */}
      <SubscriptionHero
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* 2. Overview Stat Cards */}
      <SubscriptionStats
        isLoading={isLoading}
        totalSchools={totalSchools}
        activeLicenses={activeLicenses}
        expiringSoon={expiringSoon}
        totalStudents={totalStudents}
        showStatsOnMobile={showStatsOnMobile}
        setShowStatsOnMobile={setShowStatsOnMobile}
      />

      {/* 3. Filters Row */}
      <SubscriptionFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setCurrentPage(1);
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={v => { setStatusFilter(v); setCurrentPage(1); }}
        planFilter={planFilter}
        onPlanFilterChange={v => { setPlanFilter(v); setCurrentPage(1); }}
      />

      {/* 4. Main Subscriptions Content */}
      <div className="space-y-4">
        {/* Mobile View: Always Grid */}
        <div className="grid grid-cols-1 gap-3 sm:hidden">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="p-4 rounded-2xl border border-border bg-card shadow-2xs space-y-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-11 rounded-2xl shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <Skeleton className="h-4 w-32 rounded-md" />
                    <Skeleton className="h-3 w-20 rounded-md" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border/50">
                  <Skeleton className="h-12 rounded-xl" />
                  <Skeleton className="h-12 rounded-xl" />
                </div>
              </div>
            ))
          ) : filteredTenants.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border bg-card text-muted-foreground text-xs">
              No schools found matching your search.
            </div>
          ) : (
            filteredTenants.map((tenant) => (
              <SchoolCard key={tenant.id} tenant={tenant} onEdit={handleEdit} />
            ))
          )}
        </div>

        {/* Desktop View: Grid or Table based on viewMode */}
        {viewMode === "grid" ? (
          <div className="hidden sm:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              [...Array(6)].map((_, i) => (
                <div key={i} className="p-4 rounded-2xl border border-border bg-card shadow-2xs space-y-3">
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-11 rounded-2xl shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-4 w-36 rounded-md" />
                      <Skeleton className="h-3 w-24 rounded-md" />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border/50">
                    <Skeleton className="h-12 rounded-xl" />
                    <Skeleton className="h-12 rounded-xl" />
                  </div>
                </div>
              ))
            ) : filteredTenants.length === 0 ? (
              <div className="col-span-full p-12 text-center rounded-2xl border bg-card text-muted-foreground text-xs">
                No schools found matching your search.
              </div>
            ) : (
              filteredTenants.map((tenant) => (
                <SchoolCard key={tenant.id} tenant={tenant} onEdit={handleEdit} />
              ))
            )}
          </div>
        ) : (
          <div className="hidden sm:block rounded-2xl border border-border bg-card overflow-hidden shadow-2xs">
            {/* Table summary row */}
            <div className="p-3.5 sm:p-4 border-b border-border flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted-foreground">
                Showing <strong className="text-foreground font-bold">{filteredTenants.length}</strong> of {tenantsData?.total ?? 0} schools
              </p>
            </div>

            <SchoolTable
              isLoading={isLoading}
              tenants={filteredTenants}
              currentPage={currentPage}
              itemsPerPage={ITEMS_PER_PAGE}
              onEdit={handleEdit}
            />
          </div>
        )}

        {/* Unified Pagination for both Mobile Grid and Desktop */}
        {!isLoading && tenantsData && tenantsData.totalPages > 1 && (
          <div className="p-3 sm:px-6 sm:py-4 rounded-2xl border border-border bg-card shadow-2xs">
            <DataTablePagination
              page={currentPage}
              totalPages={tenantsData.totalPages}
              onPageChange={setCurrentPage}
              summary={`Showing ${(currentPage - 1) * ITEMS_PER_PAGE + 1}–${Math.min(currentPage * ITEMS_PER_PAGE, tenantsData.total)} of ${tenantsData.total} entries`}
            />
          </div>
        )}
      </div>

      {/* Manage Subscription Dialog & Confirmations */}
      <ManageSubscriptionModal
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingTenant={editingTenant}
        setEditingTenant={setEditingTenant}
        onSave={handleUpdate}
        onCancelSubscription={handleConfirmCancelSubscription}
        isSubmittingAction={isSubmittingAction}
        isConfirmUpdateOpen={isConfirmUpdateOpen}
        setIsConfirmUpdateOpen={setIsConfirmUpdateOpen}
        isConfirmCancelOpen={isConfirmCancelOpen}
        setIsConfirmCancelOpen={setIsConfirmCancelOpen}
      />
    </div>
  );
}
