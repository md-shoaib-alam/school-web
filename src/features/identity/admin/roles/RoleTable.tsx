"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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

                <div className="flex items-center gap-0.5 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-full text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 cursor-pointer"
                    onClick={() => onAssign(role)}
                  >
                    <UserPlus className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-full text-brand hover:bg-brand/10/60 cursor-pointer"
                    onClick={() => onEdit(role)}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 rounded-full text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-3xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Role</AlertDialogTitle>
                        <AlertDialogDescription className="space-y-3">
                          <p>Are you sure you want to delete &quot;{role.name}&quot;? This action cannot be undone.</p>
                          {role.userCount > 0 && (
                            <span className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 rounded-lg border border-amber-200 dark:border-amber-900/50 text-xs flex flex-col gap-1 text-left">
                              <strong className="font-semibold block">Warning</strong>
                              <span>There are <strong>{role.userCount} staff member(s)</strong> currently assigned to this role.</span>
                            </span>
                          )}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                        <AlertDialogAction className="rounded-full bg-red-600 hover:bg-red-700" onClick={() => onDelete(role.id)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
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
      <div className="hidden sm:block overflow-x-auto">
      <Table>
        <TableHeader className="bg-brand/10/60 dark:bg-brand/10">
          <TableRow>
            <TableHead className="w-[250px]">Role Name</TableHead>
            <TableHead>Staff Assigned</TableHead>
            <TableHead>Permissions</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead className="text-right">Actions</TableHead>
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
              <TableRow key={role.id} className="hover:bg-muted transition-colors">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div 
                      className="size-8 rounded-lg flex items-center justify-center text-white text-sm font-bold shrink-0"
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
                <TableCell className="text-xs text-muted-foreground" suppressHydrationWarning>
                  {formatDate(role.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                      onClick={() => onAssign(role)}
                    >
                      <UserPlus className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                      onClick={() => onEdit(role)}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Role</AlertDialogTitle>
                          <AlertDialogDescription className="space-y-3">
                            <p>
                              Are you sure you want to delete &quot;{role.name}&quot;? This action cannot be undone.
                            </p>
                            {role.userCount > 0 && (
                              <span className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 rounded-lg border border-amber-200 dark:border-amber-900/50 text-xs flex flex-col gap-1 text-left block">
                                <strong className="font-semibold block">⚠️ Warning</strong>
                                <span>
                                  There are <strong>{role.userCount} staff member(s)</strong> currently assigned to this role. Deleting this role will automatically remove it from them.
                                </span>
                              </span>
                            )}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700"
                            onClick={() => onDelete(role.id)}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      </div>
    </div>
  );
}
