"use client";

import { useUrlSearch } from "@/hooks/use-url-search";
import { useReducer, useState } from "react";
import { 
  useTenants, 
  useRestoreTenant, 
  usePermanentDeleteTenant 
} from "@/lib/graphql/hooks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Building2, 
  RotateCcw, 
  Trash2, 
  Calendar,
  Clock,
  Search,
  X,
  LayoutGrid,
  List
} from "lucide-react";
import { format, addDays, differenceInDays } from "date-fns";
import { Input } from "@/components/ui/input";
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

const toSafeDate = (val: any): Date => {
  if (!val) return new Date();
  const date = new Date(val);
  if (!isNaN(date.getTime())) return date;
  // Attempt to parse numerical strings that new Date() might fail on natively
  const timestamp = Number(val);
  if (!isNaN(timestamp) && timestamp > 0) return new Date(timestamp);
  return new Date();
};

type State = {
  currentPage: number;
  isRestoring: boolean;
  isPurging: boolean;
  selectedTenant: any;
  restoreDialogOpen: boolean;
  purgeDialogOpen: boolean;
};

type Action =
  | { type: "SET_CURRENT_PAGE"; payload: number }
  | { type: "SET_IS_RESTORING"; payload: boolean }
  | { type: "SET_IS_PURGING"; payload: boolean }
  | { type: "SET_SELECTED_TENANT"; payload: any }
  | { type: "SET_RESTORE_DIALOG_OPEN"; payload: boolean }
  | { type: "SET_PURGE_DIALOG_OPEN"; payload: boolean };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_CURRENT_PAGE":
      return { ...state, currentPage: action.payload };
    case "SET_IS_RESTORING":
      return { ...state, isRestoring: action.payload };
    case "SET_IS_PURGING":
      return { ...state, isPurging: action.payload };
    case "SET_SELECTED_TENANT":
      return { ...state, selectedTenant: action.payload };
    case "SET_RESTORE_DIALOG_OPEN":
      return { ...state, restoreDialogOpen: action.payload };
    case "SET_PURGE_DIALOG_OPEN":
      return { ...state, purgeDialogOpen: action.payload };
    default:
      return state;
  }
}

const initialState: State = {
  currentPage: 1,
  isRestoring: false,
  isPurging: false,
  selectedTenant: null,
  restoreDialogOpen: false,
  purgeDialogOpen: false,
};

export function SuperAdminDeletedTenants() {
  const [search, setSearch] = useUrlSearch();
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    currentPage,
    isRestoring,
    isPurging,
    selectedTenant,
    restoreDialogOpen,
    purgeDialogOpen,
  } = state;

  // Specifically fetch deleted records using the "deleted" filter key
  const { data, isLoading, refetch } = useTenants({
    status: "deleted",
    search: search || undefined,
    page: currentPage,
    limit: 50
  });

  const restoreMutation = useRestoreTenant();
  const purgeMutation = usePermanentDeleteTenant();

  const tenants = data?.tenants ?? [];
  const hasSearch = search.trim().length > 0;

  const emptyState = (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
      <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
        {hasSearch ? <Search className="size-6" /> : <Building2 className="size-6" />}
      </div>
      <p className="font-semibold text-foreground text-sm">
        {hasSearch ? "No matching schools" : "Bin is empty"}
      </p>
      <p className="text-xs text-muted-foreground mt-1 max-w-xs">
        {hasSearch
          ? `No deleted schools match "${search.trim()}".`
          : "No deleted schools right now."}
      </p>
      {hasSearch && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSearch("")}
          className="mt-4 h-8 px-4 rounded-full text-xs font-semibold border-brand/25 bg-brand/10 text-brand hover:bg-brand/15 hover:text-brand dark:text-blue-300 cursor-pointer"
        >
          Clear search
        </Button>
      )}
    </div>
  );

  const calculateDaysLeft = (deletedAtStr: string) => {
    if (!deletedAtStr) return 0;
    const deletedDate = toSafeDate(deletedAtStr);
    const expiryDate = addDays(deletedDate, 28);
    const days = differenceInDays(expiryDate, new Date());
    return Math.max(0, days);
  };

  const handleRestore = async () => {
    if (!selectedTenant) return;
    dispatch({ type: "SET_IS_RESTORING", payload: true });
    try {
      await restoreMutation.mutateAsync(selectedTenant.id);
      dispatch({ type: "SET_RESTORE_DIALOG_OPEN", payload: false });
      refetch();
    } catch (err) {
      // Hook handles toast
    } finally {
      dispatch({ type: "SET_IS_RESTORING", payload: false });
    }
  };

  const handlePurge = async () => {
    if (!selectedTenant) return;
    dispatch({ type: "SET_IS_PURGING", payload: true });
    try {
      await purgeMutation.mutateAsync(selectedTenant.id);
      dispatch({ type: "SET_PURGE_DIALOG_OPEN", payload: false });
      refetch();
    } catch (err) {
       // Hook handles toast
    } finally {
      dispatch({ type: "SET_IS_PURGING", payload: false });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Compact Pill Header, Search & View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs self-start">
          <span className="grid size-4 place-items-center text-brand dark:text-blue-400 shrink-0">
            <Trash2 className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            Deleted Schools
          </h1>
          <span className="inline-flex items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 px-2 py-0.5 text-[10.5px] font-semibold tabular-nums leading-none">
            {tenants.length}
          </span>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search deleted schools..."
              className="pl-9 pr-8 h-9 bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 rounded-full shadow-2xs text-xs placeholder:text-muted-foreground w-full focus-visible:border-brand dark:focus-visible:border-brand focus-visible:ring-0"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Gliding Grid/List Toggle (Desktop) */}
          <div
            role="group"
            aria-label="View mode"
            className="hidden sm:inline-grid grid-cols-2 items-center relative rounded-full border border-slate-200/90 dark:border-zinc-800 bg-slate-100/90 dark:bg-zinc-900 p-0.5 h-9 shadow-2xs shrink-0"
          >
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-brand shadow-2xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                viewMode === "list" ? "translate-x-full" : "translate-x-0"
              )}
            />
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              className={cn(
                "relative z-10 inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap",
                viewMode === "grid"
                  ? "text-white"
                  : "text-muted-foreground hover:text-foreground hover:bg-slate-200/70 dark:hover:bg-white/[0.07]"
              )}
            >
              <LayoutGrid className="size-3.5 shrink-0" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={cn(
                "relative z-10 inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap",
                viewMode === "list"
                  ? "text-white"
                  : "text-muted-foreground hover:text-foreground hover:bg-slate-200/70 dark:hover:bg-white/[0.07]"
              )}
            >
              <List className="size-3.5 shrink-0" />
              <span>List</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Desktop grid view (sm+) — sits directly on page without outer double-box ── */}
      {viewMode === "grid" ? (
        <div className="hidden sm:block">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card p-4 space-y-4 shadow-2xs"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-10 rounded-full shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-4 w-32 rounded-full" />
                      <Skeleton className="h-3 w-20 rounded-full" />
                    </div>
                  </div>
                  <Skeleton className="h-12 w-full rounded-xl" />
                  <div className="flex gap-2">
                    <Skeleton className="h-9 flex-1 rounded-full" />
                    <Skeleton className="h-9 flex-1 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : tenants.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs">
              {emptyState}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tenants.map((tenant: any) => {
                const deletedDate = toSafeDate(tenant.deletedAt || tenant.updatedAt);
                const daysLeft = calculateDaysLeft(tenant.deletedAt || tenant.updatedAt);
                const isUrgent = daysLeft <= 7;
                const estimatedExpiryDate = addDays(deletedDate, 28);

                return (
                  <div
                    key={tenant.id}
                    className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card hover:border-brand/30 p-4 flex flex-col gap-3.5 shadow-2xs transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="size-10 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center shrink-0">
                          <Building2 className="size-4.5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-sm text-foreground truncate leading-tight">
                            {tenant.name}
                          </h4>
                          <p className="text-[11px] font-mono text-muted-foreground truncate mt-0.5">
                            /{tenant.slug}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 whitespace-nowrap ${
                          isUrgent
                            ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25"
                            : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25"
                        }`}
                      >
                        <span className={`size-1.5 rounded-full shrink-0 ${isUrgent ? "bg-rose-500" : "bg-amber-500"}`} />
                        {daysLeft}d left
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/70 bg-muted/30 p-2.5 text-xs">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Deleted On
                        </p>
                        <p className="font-semibold text-foreground mt-0.5 tabular-nums">
                          {tenant.deletedAt ? format(deletedDate, "MMM d, yyyy") : "Unknown"}
                        </p>
                      </div>
                      <div className="border-l border-border/70 pl-2.5">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Purges On
                        </p>
                        <p className="font-semibold text-foreground mt-0.5 tabular-nums">
                          {format(estimatedExpiryDate, "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-auto pt-0.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex-1 h-9 gap-1.5 border border-brand/25 bg-brand/10 hover:bg-brand/15 hover:text-brand dark:hover:text-blue-200 text-brand dark:text-blue-300 text-xs font-semibold rounded-full transition-colors cursor-pointer"
                        onClick={() => {
                          dispatch({ type: "SET_SELECTED_TENANT", payload: tenant });
                          dispatch({ type: "SET_RESTORE_DIALOG_OPEN", payload: true });
                        }}
                      >
                        <RotateCcw className="size-3.5" />
                        Restore
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex-1 h-9 gap-1.5 border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-300 text-rose-600 dark:text-rose-400 text-xs font-semibold rounded-full transition-colors cursor-pointer"
                        onClick={() => {
                          dispatch({ type: "SET_SELECTED_TENANT", payload: tenant });
                          dispatch({ type: "SET_PURGE_DIALOG_OPEN", payload: true });
                        }}
                      >
                        <Trash2 className="size-3.5" />
                        Delete
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {/* Main Content Card: Deletion Queue (Mobile always + Desktop List mode) */}
      <div
        className={cn(
          "rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden",
          viewMode === "grid" && "sm:hidden"
        )}
      >
        {/* Compact Table Meta Row */}
        <div className="px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-zinc-800">
          <p className="text-xs text-muted-foreground">
            Showing <strong className="font-semibold text-foreground tabular-nums">{tenants.length}</strong>{" "}
            deleted {tenants.length === 1 ? "school" : "schools"}
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-muted/40 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            <Clock className="size-3 text-brand dark:text-blue-400 shrink-0" />
            28-day retention before removal
          </span>
        </div>

        {/* ── Mobile card list (< sm) ── */}
        <div className="sm:hidden divide-y divide-border">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-9 rounded-xl shrink-0" />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <Skeleton className="h-4 w-32 rounded-md" />
                    <Skeleton className="h-3 w-20 rounded-md" />
                  </div>
                  <Skeleton className="h-5 w-16 rounded-full shrink-0" />
                </div>
                <Skeleton className="h-3 w-44 rounded-md" />
                <div className="flex items-center gap-2 pt-0.5">
                  <Skeleton className="h-8 flex-1 rounded-lg" />
                  <Skeleton className="h-8 flex-1 rounded-lg" />
                </div>
              </div>
            ))
          ) : tenants.length === 0 ? (
            emptyState
          ) : (
            tenants.map((tenant: any) => {
              const deletedDate = toSafeDate(tenant.deletedAt || tenant.updatedAt);
              const daysLeft = calculateDaysLeft(tenant.deletedAt || tenant.updatedAt);
              const isUrgent = daysLeft <= 7;
              const estimatedExpiryDate = addDays(deletedDate, 28);

              return (
                <div key={tenant.id} className="p-4 space-y-3">
                  {/* School name + slug */}
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-xl bg-muted flex items-center justify-center text-muted-foreground border  shrink-0">
                      <Building2 className="size-4.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-foreground truncate">{tenant.name}</div>
                      <div className="text-xs text-muted-foreground truncate">/{tenant.slug}</div>
                    </div>
                    {/* Retention badge */}
                    <span className={`ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border shrink-0 ${
                      isUrgent
                        ? "bg-red-50 dark:bg-red-950/40 text-red-600 border-red-200 dark:border-red-800/50"
                        : "bg-amber-50 dark:bg-amber-950/40 text-amber-600 border-amber-200 dark:border-amber-800/50"
                    }`}>
                      <Clock className="size-3 shrink-0" />
                      {daysLeft}d left
                    </span>
                  </div>

                  {/* Deletion date */}
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="size-3.5 shrink-0 text-muted-foreground" />
                    <span>Deleted: {tenant.deletedAt ? format(deletedDate, "MMM d, yyyy") : "Unknown"}</span>
                    <span className="text-muted-foreground mx-0.5">·</span>
                    <span>Purges {format(estimatedExpiryDate, "MMM d")}</span>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 h-9 gap-1.5 border border-brand/25 bg-brand/10 hover:bg-brand/15 text-brand dark:text-blue-300 text-xs font-semibold rounded-full cursor-pointer"
                      onClick={() => {
                        dispatch({ type: "SET_SELECTED_TENANT", payload: tenant });
                        dispatch({ type: "SET_RESTORE_DIALOG_OPEN", payload: true });
                      }}
                    >
                      <RotateCcw className="size-3.5" />
                      Restore
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 h-9 gap-1.5 border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-semibold rounded-full cursor-pointer"
                      onClick={() => {
                        dispatch({ type: "SET_SELECTED_TENANT", payload: tenant });
                        dispatch({ type: "SET_PURGE_DIALOG_OPEN", payload: true });
                      }}
                    >
                      <Trash2 className="size-3.5" />
                      Delete Forever
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ── Desktop table (sm+) ── */}
        <div className="hidden sm:block overflow-x-auto">
          <Table>
            <TableHeader className="bg-transparent">
              <TableRow className="hover:bg-transparent border-b border-slate-100 dark:border-zinc-800">
                <TableHead className="h-12 w-12 pl-5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  #
                </TableHead>
                <TableHead className="h-12 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  School
                </TableHead>
                <TableHead className="h-12 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  Deleted On
                </TableHead>
                <TableHead className="h-12 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  Retention
                </TableHead>
                <TableHead className="h-12 px-4 text-right pr-5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i} className="border-b border-slate-100 dark:border-zinc-800/80 last:border-none">
                    <TableCell className="pl-5 py-3.5">
                      <Skeleton className="h-3.5 w-4 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-8 rounded-full shrink-0" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-3.5 w-36 rounded-full" />
                          <Skeleton className="h-3 w-20 rounded-full" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-3.5 w-28 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4 pr-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Skeleton className="h-8 w-20 rounded-full" />
                        <Skeleton className="h-8 w-24 rounded-full" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : tenants.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={5} className="p-0">
                    {emptyState}
                  </TableCell>
                </TableRow>
              ) : (
                tenants.map((tenant: any, idx: number) => {
                  const deletedDate = toSafeDate(tenant.deletedAt || tenant.updatedAt);
                  const daysLeft = calculateDaysLeft(tenant.deletedAt || tenant.updatedAt);
                  const isUrgent = daysLeft <= 7;
                  const estimatedExpiryDate = addDays(deletedDate, 28);

                  return (
                    <TableRow
                      key={tenant.id}
                      className="border-b border-slate-100 dark:border-zinc-800/80 last:border-none hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                    >
                      {/* # */}
                      <TableCell className="w-12 py-3 pl-5 text-xs font-semibold text-muted-foreground tabular-nums">
                        {idx + 1}
                      </TableCell>

                      {/* School Details */}
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="size-8 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center shrink-0">
                            <Building2 className="size-4" />
                          </div>
                          <div>
                            <div className="font-semibold text-xs sm:text-[13px] text-foreground leading-tight">
                              {tenant.name}
                            </div>
                            <div className="text-[11px] text-muted-foreground mt-0.5">
                              /{tenant.slug}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      {/* Deletion Event */}
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-1.5 text-xs text-foreground font-medium whitespace-nowrap">
                          <Calendar className="size-3.5 text-muted-foreground shrink-0" />
                          <span>
                            {tenant.deletedAt
                              ? format(deletedDate, "MMM d, yyyy")
                              : "Unknown"}
                          </span>
                        </div>
                      </TableCell>

                      {/* Retention Status */}
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              isUrgent
                                ? "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800/50"
                                : "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/50"
                            }`}
                          >
                            <span className={`size-1.5 rounded-full shrink-0 ${isUrgent ? "bg-rose-500" : "bg-amber-500"}`} />
                            {daysLeft}d left
                          </span>
                          <span className="text-[11px] text-muted-foreground font-normal whitespace-nowrap">
                            {format(estimatedExpiryDate, "MMM d, yyyy")}
                          </span>
                        </div>
                      </TableCell>

                      {/* Reclamation Actions */}
                      <TableCell className="px-4 py-3 text-right pr-5">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-3.5 gap-1.5 border border-brand/25 bg-brand/10 hover:bg-brand/15 hover:text-brand dark:hover:text-blue-200 text-brand dark:text-blue-300 text-xs font-semibold rounded-full transition-colors cursor-pointer"
                            onClick={() => {
                              dispatch({ type: "SET_SELECTED_TENANT", payload: tenant });
                              dispatch({ type: "SET_RESTORE_DIALOG_OPEN", payload: true });
                            }}
                          >
                            <RotateCcw className="size-3" />
                            Restore
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-3.5 gap-1.5 border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-300 text-rose-600 dark:text-rose-400 text-xs font-semibold rounded-full transition-colors cursor-pointer"
                            onClick={() => {
                              dispatch({ type: "SET_SELECTED_TENANT", payload: tenant });
                              dispatch({ type: "SET_PURGE_DIALOG_OPEN", payload: true });
                            }}
                          >
                            <Trash2 className="size-3" />
                            Delete Forever
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Restore Confirmation */}
      <AlertDialog open={restoreDialogOpen} onOpenChange={(open) => dispatch({ type: "SET_RESTORE_DIALOG_OPEN", payload: open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-2xl bg-brand/10 text-brand dark:text-blue-400 flex items-center justify-center shrink-0">
                <RotateCcw className="size-5" />
              </div>
              <AlertDialogTitle>Reactivate this school?</AlertDialogTitle>
            </div>
            <AlertDialogDescription>
              This reactivates{" "}
              <strong className="font-semibold text-foreground">{selectedTenant?.name}</strong>{" "}
              and restores access for all of its users.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isRestoring}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleRestore(); }}
              disabled={isRestoring}
              className="bg-brand hover:bg-brand/90 text-white border-none"
            >
              {isRestoring ? "Restoring..." : "Reactivate School"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Hard Delete Confirmation */}
      <AlertDialog open={purgeDialogOpen} onOpenChange={(open) => dispatch({ type: "SET_PURGE_DIALOG_OPEN", payload: open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Trash2 className="size-5" />
              </div>
              <AlertDialogTitle>Permanently delete school?</AlertDialogTitle>
            </div>
            <AlertDialogDescription asChild>
              <div className="space-y-2 text-xs sm:text-[13px] text-muted-foreground leading-relaxed">
                <p>
                  This permanently deletes{" "}
                  <strong className="font-semibold text-foreground">{selectedTenant?.name}</strong>{" "}
                  and all associated data:
                </p>
                <ul className="list-disc list-inside space-y-0.5 ml-1">
                  <li>Subscriptions and transaction records</li>
                  <li>User accounts</li>
                  <li>Gradebooks, attendance, and uploaded assets</li>
                </ul>
                <p className="font-semibold text-rose-600 dark:text-rose-400 pt-1">
                  This cannot be undone.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPurging}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handlePurge(); }}
              disabled={isPurging}
              className="bg-rose-600 text-white hover:bg-rose-700 border-none"
            >
              {isPurging ? "Deleting..." : "Permanently Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
