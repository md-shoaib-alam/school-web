"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { RowActionsMenu } from "@/components/shared/row-actions-menu";
import { Pencil, Trash2, UserPlus, Users, Shield } from "lucide-react";
import { ACTION_LABELS, PERMISSION_MODULES } from "./constants";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { RoleRecord } from "./types";

const ACTION_COLORS: Record<string, string> = {
  view: "bg-muted text-foreground ",
  create: "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/50",
  edit: "bg-amber-50 text-amber-700 border-amber-100/70 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30",
  delete: "bg-rose-50 text-rose-700 border-rose-100/70 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30",
};

interface RoleTableProps {
  roles: RoleRecord[];
  allStaff?: any[];
  onEdit: (role: RoleRecord) => void;
  onAssign: (role: RoleRecord) => void;
  onDelete: (id: string) => void;
}

const formatDate = (dateStr: string) => {
  try {
    return new Date(dateStr).toLocaleDateString();
  } catch (e) {
    return dateStr;
  }
};

export function RoleTable({ roles, allStaff = [], onEdit, onAssign, onDelete }: RoleTableProps) {
  const [deleteTarget, setDeleteTarget] = useState<RoleRecord | null>(null);

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden">
      {/* Mobile Compact Rows (< sm) */}
      <div className="sm:hidden divide-y divide-slate-100 dark:divide-zinc-800/80">
        {roles.map((role) => {
          let perms = {};
          try {
            perms = typeof role.permissions === 'string'
              ? JSON.parse(role.permissions || "{}")
              : (role.permissions || {});
          } catch { perms = {}; }
          const permCount = Object.values(perms).flat().length;

          return (
            <div key={role.id} className="p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="size-9 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0"
                    style={{ backgroundColor: role.color }}
                  >
                    {role.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">{role.name}</p>
                    {role.description && (
                      <p className="text-[11px] text-muted-foreground line-clamp-1">{role.description}</p>
                    )}
                  </div>
                </div>

                <RowActionsMenu
                  ariaLabel={`Actions for ${role.name}`}
                  items={[
                    {
                      label: "Assign Staff",
                      icon: <UserPlus />,
                      tone: "brand",
                      onSelect: () => onAssign(role),
                    },
                    {
                      label: "Edit Role",
                      icon: <Pencil />,
                      tone: "brand",
                      onSelect: () => onEdit(role),
                    },
                    {
                      label: "Delete Role",
                      icon: <Trash2 />,
                      destructive: true,
                      separatorBefore: true,
                      onSelect: () => setDeleteTarget(role),
                    },
                  ]}
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pl-11">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-[11px] font-semibold text-foreground">
                  <Users className="size-3 text-muted-foreground" />
                  {role.userCount} staff
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand/10 dark:bg-brand/20 text-[11px] font-semibold text-brand dark:text-blue-300">
                  <Shield className="size-3" />
                  {permCount} permissions
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table (>= sm) */}
      <div className="hidden sm:block overflow-x-auto no-scrollbar">
      <Table>
        <TableHeader className="bg-transparent">
          <TableRow className="border-slate-100 dark:border-zinc-800 hover:bg-transparent">
            <TableHead className="h-12 pl-5 w-[250px] text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Role Name</TableHead>
            <TableHead className="h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Staff Assigned</TableHead>
            <TableHead className="h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Permissions</TableHead>
            <TableHead className="h-12 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Created At</TableHead>
            <TableHead className="h-12 pr-5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {roles.map((role) => {
             let perms = {};
             try {
               perms = typeof role.permissions === 'string' 
                 ? JSON.parse(role.permissions || "{}") 
                 : (role.permissions || {});
             } catch (e) { perms = {}; }
             const permCount = Object.values(perms).flat().length;

             return (
              <TableRow key={role.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 border-slate-100 dark:border-zinc-800/80 transition-colors">
                <TableCell className="pl-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div 
                      className="size-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                      style={{ backgroundColor: role.color }}
                    >
                      {role.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{role.name}</p>
                      {role.description && (
                        <p className="text-[10px] text-muted-foreground line-clamp-1">{role.description}</p>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  {role.userCount === 0 ? (
                    <span className="text-xs text-muted-foreground italic pl-3 select-none">0 staff</span>
                  ) : (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Badge 
                          variant="outline" 
                          className="cursor-pointer bg-muted hover:bg-muted text-foreground font-semibold  px-2.5 py-1 rounded-md flex items-center gap-1.5 transition-colors select-none w-fit"
                        >
                          <Users className="size-3 text-muted-foreground" />
                          <span>{role.userCount} staff</span>
                        </Badge>
                      </PopoverTrigger>
                      <PopoverContent className="w-80 p-4 space-y-3 bg-popover/95 backdrop-blur-md shadow-xl border rounded-xl" align="start">
                        <div className="flex items-center gap-1.5 text-xs text-brand dark:text-blue-300 font-bold uppercase tracking-wider mb-1">
                          <Users className="size-3.5" />
                          <span>Assigned Staff ({role.userCount})</span>
                        </div>
                        <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
                          {allStaff
                            .filter((u) => u.customRole?.id === role.id)
                            .map((staff) => (
                              <div
                                key={staff.id}
                                className="flex items-center gap-2.5 p-2 rounded-lg bg-muted border"
                              >
                                <div className="size-7 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 flex items-center justify-center text-[11px] font-bold shrink-0">
                                  {staff.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-semibold text-foreground truncate">{staff.name}</p>
                                  <p className="text-[10px] text-muted-foreground truncate">{staff.email}</p>
                                </div>
                              </div>
                            ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                </TableCell>
                <TableCell>
                  {permCount === 0 ? (
                    <span className="text-xs text-muted-foreground italic">No permissions</span>
                  ) : (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Badge 
                          variant="outline" 
                          className="cursor-pointer bg-muted hover:bg-muted text-foreground font-semibold  px-2.5 py-1 rounded-md flex items-center gap-1.5 transition-colors select-none w-fit"
                        >
                          <Shield className="size-3 text-muted-foreground" />
                          <span>{permCount} permissions</span>
                        </Badge>
                      </PopoverTrigger>
                      <PopoverContent className="w-80 p-4 space-y-3 bg-popover/95 backdrop-blur-md shadow-xl border  rounded-xl" align="start">
                        <div className="flex items-center gap-1.5 text-xs text-brand dark:text-blue-300 font-bold uppercase tracking-wider mb-1">
                          <Shield className="size-3.5" />
                          <span>Granted Permissions</span>
                        </div>
                        <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
                          {Object.entries(perms).map(([mod, actions]) => {
                            if (!Array.isArray(actions) || actions.length === 0) return null;
                            const moduleLabel = PERMISSION_MODULES.find((m) => m.key === mod)?.label || mod;
                            return (
                              <div 
                                key={mod} 
                                className="flex items-start justify-between gap-3 p-2 rounded-lg bg-muted border "
                              >
                                <span className="font-bold text-xs text-foreground mt-0.5">{moduleLabel}</span>
                                <div className="flex flex-wrap gap-1 justify-end max-w-[70%]">
                                  {actions.map((action: string) => {
                                    const colorClass = ACTION_COLORS[action] || "bg-muted text-foreground  dark:";
                                    return (
                                      <span
                                        key={action}
                                        className={`text-[9px] px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider border ${colorClass}`}
                                      >
                                        {ACTION_LABELS[action] || action}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground tabular-nums" suppressHydrationWarning>
                  {formatDate(role.createdAt)}
                </TableCell>
                <TableCell className="pr-5 text-right">
                  <RowActionsMenu
                    ariaLabel={`Actions for ${role.name}`}
                    items={[
                      {
                        label: "Assign Staff",
                        icon: <UserPlus />,
                        tone: "brand",
                        onSelect: () => onAssign(role),
                      },
                      {
                        label: "Edit Role",
                        icon: <Pencil />,
                        tone: "brand",
                        onSelect: () => onEdit(role),
                      },
                      {
                        label: "Delete Role",
                        icon: <Trash2 />,
                        destructive: true,
                        separatorBefore: true,
                        onSelect: () => setDeleteTarget(role),
                      },
                    ]}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="Delete Role"
        description={
          <span className="flex flex-col gap-2.5">
            <span>
              Are you sure you want to delete{" "}
              <strong className="font-semibold text-foreground">&quot;{deleteTarget?.name}&quot;</strong>? This action cannot be undone.
            </span>
            {(deleteTarget?.userCount ?? 0) > 0 && (
              <span className="p-3 bg-amber-500/10 text-amber-700 dark:text-amber-300 rounded-xl border border-amber-500/20 text-xs flex flex-col gap-0.5 text-left">
                <strong className="font-semibold">Warning</strong>
                <span>
                  There are <strong>{deleteTarget?.userCount} staff member(s)</strong> currently assigned to this role. Deleting this role will automatically remove it from them.
                </span>
              </span>
            )}
          </span>
        }
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteTarget) onDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
