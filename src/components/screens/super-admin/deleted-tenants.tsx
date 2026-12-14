"use client";

import { useReducer } from "react";
import { 
  useTenants, 
  useRestoreTenant, 
  usePermanentDeleteTenant 
} from "@/lib/graphql/hooks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
  X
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
  search: string;
  currentPage: number;
  isRestoring: boolean;
  isPurging: boolean;
  selectedTenant: any;
  restoreDialogOpen: boolean;
  purgeDialogOpen: boolean;
};

type Action =
  | { type: "SET_SEARCH"; payload: string }
  | { type: "SET_CURRENT_PAGE"; payload: number }
  | { type: "SET_IS_RESTORING"; payload: boolean }
  | { type: "SET_IS_PURGING"; payload: boolean }
  | { type: "SET_SELECTED_TENANT"; payload: any }
  | { type: "SET_RESTORE_DIALOG_OPEN"; payload: boolean }
  | { type: "SET_PURGE_DIALOG_OPEN"; payload: boolean };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_SEARCH":
      return { ...state, search: action.payload, currentPage: 1 };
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
  search: "",
  currentPage: 1,
  isRestoring: false,
  isPurging: false,
  selectedTenant: null,
  restoreDialogOpen: false,
  purgeDialogOpen: false,
};

export function SuperAdminDeletedTenants() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    search,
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
      {/* Compact Pill Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs self-start">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
            <Trash2 className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            Deleted Schools
          </h1>
          <span className="inline-flex items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] px-2 py-0.5 text-[10.5px] font-semibold tabular-nums leading-none">
            {tenants.length}
          </span>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search deleted schools..."
            className="pl-9 pr-8 h-9 bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 rounded-full shadow-2xs text-xs placeholder:text-muted-foreground w-full"
            value={search}
            onChange={(e) => dispatch({ type: "SET_SEARCH", payload: e.target.value })}
          />
          {search && (
            <button
              type="button"
              onClick={() => dispatch({ type: "SET_SEARCH", payload: "" })}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content Card: Deletion Queue */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
        {/* Card Header */}
        <div className="px-4 py-3.5 sm:px-5 flex items-center gap-3 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
          <div className="size-9 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
            <Trash2 className="size-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground leading-tight">
              Deletion Queue
            </h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              28-day retention window before permanent removal.
            </p>
          </div>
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
            <div className="flex flex-col items-center justify-center gap-2 py-14">
              <div className="size-12 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground">
                <Building2 className="size-6 opacity-40" />
              </div>
              <p className="font-medium text-foreground text-sm">Bin is empty</p>
              <p className="text-xs text-muted-foreground">No schools are currently slated for disposal.</p>
            </div>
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
                      variant="outline"
                      size="sm"
                      className="flex-1 h-8 gap-1.5 border-emerald-300 bg-emerald-50/50 hover:bg-emerald-100/70 text-emerald-700 dark:text-emerald-300 dark:border-emerald-700/80 dark:bg-emerald-950/30 text-xs font-semibold rounded-lg"
                      onClick={() => {
                        dispatch({ type: "SET_SELECTED_TENANT", payload: tenant });
                        dispatch({ type: "SET_RESTORE_DIALOG_OPEN", payload: true });
                      }}
                    >
                      <RotateCcw className="size-3.5" />
                      Restore
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 h-8 gap-1.5 border-red-200 bg-red-50/60 hover:bg-red-100/80 text-red-600 dark:text-red-400 dark:border-red-900/60 dark:bg-red-950/30 text-xs font-semibold rounded-lg"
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
            <TableHeader>
              <TableRow className="bg-[#E6F4F1]/60 dark:bg-[#0D9488]/10 hover:bg-[#E6F4F1]/60 dark:hover:bg-[#0D9488]/10 border-b border-slate-200/70 dark:border-zinc-800">
                <TableHead className="w-12 py-3 pl-5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                  #
                </TableHead>
                <TableHead className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                  School
                </TableHead>
                <TableHead className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                  Deleted On
                </TableHead>
                <TableHead className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                  Retention
                </TableHead>
                <TableHead className="py-3 px-4 text-right pr-5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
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
                  <TableCell colSpan={5} className="h-44 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="size-11 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center">
                        <Building2 className="size-5" />
                      </div>
                      <p className="font-bold text-foreground text-sm">Bin is empty</p>
                      <p className="text-xs text-muted-foreground">No deleted schools right now.</p>
                    </div>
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
                          <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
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
                            variant="outline"
                            size="sm"
                            className="h-8 px-3 gap-1.5 border-[#0D9488]/30 bg-[#E6F4F1]/60 hover:bg-[#0D9488] hover:text-white text-[#0F766E] dark:text-[#2DD4BF] text-xs font-semibold rounded-full transition-colors cursor-pointer"
                            onClick={() => {
                              dispatch({ type: "SET_SELECTED_TENANT", payload: tenant });
                              dispatch({ type: "SET_RESTORE_DIALOG_OPEN", payload: true });
                            }}
                          >
                            <RotateCcw className="size-3" />
                            Restore
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7.5 px-2.5 gap-1.5 border-rose-200 hover:border-rose-300 dark:border-rose-900/60 bg-rose-50/60 hover:bg-rose-100/80 text-rose-600 dark:text-rose-400 dark:bg-rose-950/30 text-xs font-medium rounded-lg shadow-2xs transition-colors"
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
            <AlertDialogTitle>Reactivate this school?</AlertDialogTitle>
            <AlertDialogDescription>
              This reactivates {selectedTenant?.name} and restores access for all of its users.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isRestoring}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleRestore(); }}
              disabled={isRestoring}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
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
            <AlertDialogTitle className="text-destructive">Permanently delete this school?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2">
                <p>This permanently deletes {selectedTenant?.name} and all associated data:</p>
                <ul className="list-disc list-inside text-sm ml-2">
                  <li>Subscriptions and transaction records</li>
                  <li>User accounts</li>
                  <li>Gradebooks, attendance, and uploaded assets</li>
                </ul>
                <p className="font-bold mt-4 text-destructive">This cannot be undone.</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPurging}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handlePurge(); }}
              disabled={isPurging}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isPurging ? "Deleting..." : "Permanently Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
