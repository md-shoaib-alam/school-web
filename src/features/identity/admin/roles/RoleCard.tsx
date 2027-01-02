"use client";

import { useState } from "react";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { RowActionsMenu } from "@/components/shared/row-actions-menu";
import { Pencil, Shield, Trash2, UserPlus, Users } from "lucide-react";
import { ACTION_LABELS, PERMISSION_MODULES } from "./constants";
import type { RoleRecord } from "./types";

interface RoleCardProps {
  role: RoleRecord;
  onEdit: (role: RoleRecord) => void;
  onAssign: (role: RoleRecord) => void;
  onDelete: (id: string) => void;
}

const ACTION_COLORS: Record<string, string> = {
  view: "bg-muted text-foreground border-border/80",
  create: "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/50",
  edit: "bg-amber-50 text-amber-700 border-amber-100/70 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30",
  delete: "bg-rose-50 text-rose-700 border-rose-100/70 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30",
};

export function RoleCard({ role, onEdit, onAssign, onDelete }: RoleCardProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  let perms = {};
  if (typeof role.permissions === "string") {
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
  const permCount = Object.values(perms).flat().length;

  return (
    <Card className="p-5 gap-4 rounded-2xl bg-card border border-slate-200/90 dark:border-zinc-800 shadow-none hover:border-brand/30 hover:shadow-sm transition-all duration-200 group relative overflow-hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="size-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
            style={{ backgroundColor: role.color }}
          >
            {role.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <CardTitle className="text-sm sm:text-base font-bold text-foreground truncate leading-tight">
              {role.name}
            </CardTitle>
            {role.description && (
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1 leading-snug">
                {role.description}
              </p>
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
              onSelect: () => setDeleteOpen(true),
            },
          ]}
        />
      </div>

      {/* Info pills */}
      <div className="flex items-center gap-2 flex-wrap">
        <Badge
          variant="outline"
          onClick={() => onAssign(role)}
          className="cursor-pointer bg-brand/10 text-brand hover:bg-brand/15 font-medium border-brand/20 px-2.5 py-0.5 rounded-full text-[11px] flex items-center gap-1.5 transition-colors tabular-nums"
        >
          <Users className="size-3 shrink-0" />
          <span>{role.userCount} staff</span>
        </Badge>

        <Badge
          variant="outline"
          className="bg-muted/60 text-muted-foreground font-medium border-border/70 px-2.5 py-0.5 rounded-full text-[11px] flex items-center gap-1.5 cursor-default tabular-nums"
        >
          <Shield className="size-3 shrink-0" />
          <span>{permCount} permissions</span>
        </Badge>
      </div>

      {permCount > 0 && (
        <div className="border-t border-border/60 pt-3 flex flex-col gap-2">
          {Object.entries(perms).map(([mod, actions]) => {
            if (!Array.isArray(actions) || actions.length === 0) return null;
            const moduleLabel = PERMISSION_MODULES.find((m) => m.key === mod)?.label || mod;
            return (
              <div
                key={mod}
                className="flex items-center justify-between gap-3 rounded-xl bg-muted/40 border border-border/50 px-3 py-2"
              >
                <span className="text-xs font-medium text-foreground capitalize shrink-0">
                  {moduleLabel}
                </span>
                <div className="flex flex-wrap items-center justify-end gap-1">
                  {actions.map((action: string) => {
                    const colorClass = ACTION_COLORS[action] || "bg-muted text-foreground border-border";
                    return (
                      <span
                        key={action}
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide border leading-none ${colorClass}`}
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
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Role"
        description={
          <span className="flex flex-col gap-2.5">
            <span>
              Are you sure you want to delete{" "}
              <strong className="font-semibold text-foreground">&quot;{role.name}&quot;</strong>? This action cannot be undone.
            </span>
            {role.userCount > 0 && (
              <span className="p-3 bg-amber-500/10 text-amber-700 dark:text-amber-300 rounded-xl border border-amber-500/20 text-xs flex flex-col gap-0.5 text-left">
                <strong className="font-semibold">Warning</strong>
                <span>
                  There are <strong>{role.userCount} staff member(s)</strong> currently assigned to this role. Deleting this role will automatically remove it from them.
                </span>
              </span>
            )}
          </span>
        }
        confirmLabel="Delete"
        onConfirm={() => {
          onDelete(role.id);
          setDeleteOpen(false);
        }}
      />
    </Card>
  );
}
