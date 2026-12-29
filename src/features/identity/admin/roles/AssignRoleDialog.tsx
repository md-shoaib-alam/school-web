"use client";

import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Check, Loader2, Search, SearchX, UserMinus, UserPlus, Users, X, ChevronDown, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RoleRecord, UserRecord } from "./types";

interface AssignRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeRole: RoleRecord | null;
  loading: boolean;
  assignedUsers: UserRecord[];
  filteredAvailable: UserRecord[];
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  assigningLoading: string | null;
  onAssignChange: (userId: string, targetRoleId: string | null) => void;
}

export function AssignRoleDialog({
  open,
  onOpenChange,
  activeRole,
  loading,
  assignedUsers,
  filteredAvailable,
  searchQuery,
  setSearchQuery,
  assigningLoading,
  onAssignChange,
}: AssignRoleDialogProps) {
  const getInitial = (name: string) => name.charAt(0).toUpperCase();

  const [visibleCount, setVisibleCount] = useState(15);
  const [isAssignedExpanded, setIsAssignedExpanded] = useState(true);

  const [previousSearch, setPreviousSearch] = useState(open ? searchQuery : null);
  if (previousSearch !== (open ? searchQuery : null)) {
    setPreviousSearch(open ? searchQuery : null);
    setVisibleCount(15);
  }

  const displayedAvailable = useMemo(() => {
    return filteredAvailable.slice(0, visibleCount);
  }, [filteredAvailable, visibleCount]);

  const observer = useRef<IntersectionObserver | null>(null);
  const lastElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && visibleCount < filteredAvailable.length) {
          setVisibleCount((prev) => prev + 15);
        }
      });
      if (node) observer.current.observe(node);
    },
    [visibleCount, filteredAvailable.length]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] p-0 sm:p-0 gap-0 overflow-hidden flex flex-col rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-card shadow-2xl">
        {/* Header */}
        <DialogHeader className="px-5 py-4 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 shrink-0 text-left">
          <div className="flex items-center gap-3 pr-6">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300">
              <Users className="size-4.5" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-zinc-50 leading-tight">
                Manage Staff
              </DialogTitle>
              <DialogDescription className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                {activeRole && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold text-white"
                    style={{ backgroundColor: activeRole.color || "#0A61EE" }}
                  >
                    <Shield className="size-2.5" />
                    {activeRole.name}
                  </span>
                )}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-14 gap-2">
            <Loader2 className="size-6 animate-spin text-brand" />
            <p className="text-xs text-muted-foreground">Loading staff...</p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {/* Assigned Staff Section */}
              <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/40 dark:bg-zinc-800/20 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsAssignedExpanded((v) => !v)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 text-left hover:bg-slate-100/70 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground">Assigned Staff</span>
                    <span className="inline-flex items-center rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 px-2 py-0.5 text-[10.5px] font-semibold tabular-nums">
                      {assignedUsers.length}
                    </span>
                  </div>
                  <ChevronDown
                    className={cn(
                      "size-4 text-muted-foreground transition-transform duration-200",
                      isAssignedExpanded && "rotate-180"
                    )}
                  />
                </button>

                {isAssignedExpanded && (
                  <div className="px-3 pb-3 pt-1">
                    {assignedUsers.length === 0 ? (
                      <p className="text-xs text-muted-foreground py-5 text-center rounded-xl border border-dashed border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900">
                        No staff assigned yet.
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-0.5">
                        {assignedUsers.map((user) => (
                          <div
                            key={user.id}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-brand/20 bg-brand/5 dark:bg-brand/10"
                          >
                            <Avatar className="size-8 shrink-0">
                              <AvatarFallback
                                className="text-white text-xs font-bold"
                                style={{ backgroundColor: activeRole?.color || "#0A61EE" }}
                              >
                                {getInitial(user.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs sm:text-[13px] font-semibold text-foreground truncate leading-tight">
                                {user.name}
                              </p>
                              <p className="text-[11px] text-muted-foreground truncate">
                                {user.email}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Remove from role"
                              className="size-7.5 shrink-0 rounded-full text-muted-foreground hover:bg-red-500/15 hover:text-red-500 transition-colors cursor-pointer"
                              onClick={() => onAssignChange(user.id, null)}
                              disabled={assigningLoading === user.id}
                            >
                              {assigningLoading === user.id ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <UserMinus className="size-3.5" />
                              )}
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Available to Assign Section */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 px-0.5">
                  <span className="text-xs font-bold text-foreground">Available to Assign</span>
                  <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 px-2 py-0.5 text-[10.5px] font-semibold tabular-nums">
                    {filteredAvailable.length}
                  </span>
                </div>

                {/* Pill Search */}
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
                  <Input
                    placeholder="Search teachers & staff..."
                    className="pl-9 pr-9 h-9 text-xs sm:text-sm rounded-full bg-slate-50/70 dark:bg-zinc-800/40 border-slate-200/90 dark:border-zinc-700 focus-visible:ring-0 focus-visible:border-brand dark:focus-visible:border-brand"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>

                {/* Available List */}
                <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-0.5">
                  {filteredAvailable.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-6 px-4 text-center rounded-xl border border-slate-200/70 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-800/30">
                      <div className="size-10 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-4 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-2.5">
                        {searchQuery ? (
                          <SearchX className="size-4.5" />
                        ) : (
                          <Check className="size-4.5" />
                        )}
                      </div>
                      <p className="text-xs font-semibold text-foreground">
                        {searchQuery ? "No matching staff" : "Everyone is assigned"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {searchQuery
                          ? `No staff match "${searchQuery}".`
                          : "All staff already have a role assigned."}
                      </p>
                    </div>
                  ) : (
                    <>
                      {displayedAvailable.map((user, idx) => {
                        const isLast = idx === displayedAvailable.length - 1;
                        return (
                          <div
                            key={user.id}
                            ref={isLast ? lastElementRef : undefined}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50/50 dark:bg-white/[0.025] border border-slate-200/70 dark:border-white/[0.07] hover:border-slate-300/80 dark:hover:border-white/15 transition-colors"
                          >
                            <Avatar className="size-8 shrink-0">
                              <AvatarFallback className="bg-slate-200/70 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 text-xs font-bold">
                                {getInitial(user.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs sm:text-[13px] font-semibold text-foreground truncate leading-tight">
                                {user.name}
                              </p>
                              <p className="text-[11px] text-muted-foreground truncate">
                                {user.email}
                              </p>
                            </div>
                            {user.customRole && (
                              <span
                                className="text-[10px] shrink-0 hidden sm:inline-flex rounded-full border px-2 py-0.5 font-semibold"
                                style={{
                                  borderColor: user.customRole.color + "45",
                                  color: user.customRole.color,
                                  backgroundColor: user.customRole.color + "12",
                                }}
                              >
                                {user.customRole.name}
                              </span>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7.5 shrink-0 rounded-full px-3 text-[11px] font-semibold border border-brand/25 bg-brand/10 text-brand hover:bg-brand hover:text-white dark:bg-brand/20 dark:text-blue-300 dark:border-blue-400/25 dark:hover:bg-brand dark:hover:text-white dark:hover:border-brand gap-1 transition-colors cursor-pointer"
                              onClick={() => onAssignChange(user.id, activeRole!.id)}
                              disabled={assigningLoading === user.id}
                            >
                              {assigningLoading === user.id ? (
                                <Loader2 className="size-3 animate-spin" />
                              ) : (
                                <>
                                  <UserPlus className="size-3" />
                                  <span>Add</span>
                                </>
                              )}
                            </Button>
                          </div>
                        );
                      })}
                      {visibleCount < filteredAvailable.length && (
                        <div className="flex justify-center py-2">
                          <Loader2 className="size-4 animate-spin text-brand" />
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 shrink-0 flex justify-end">
              <Button
                onClick={() => onOpenChange(false)}
                className="h-9 rounded-full bg-brand hover:bg-brand/90 text-white text-xs font-semibold px-6 shadow-xs cursor-pointer"
              >
                Done
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
