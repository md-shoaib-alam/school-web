"use client";

import * as React from "react";
import { Loader2, Trash2 } from "lucide-react";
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
import { cn } from "@/lib/utils";

type ConfirmVariant = "danger" | "warning" | "brand";

const variantStyles: Record<ConfirmVariant, { badge: string; action: string }> = {
  danger: {
    badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    action: "bg-rose-600 hover:bg-rose-700 text-white border-none",
  },
  warning: {
    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    action: "bg-amber-600 hover:bg-amber-700 text-white border-none",
  },
  brand: {
    badge: "bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300",
    action: "bg-brand hover:bg-brand/90 text-white border-none",
  },
};

export interface ConfirmDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  loadingLabel?: string;
  variant?: ConfirmVariant;
  icon?: React.ReactNode;
  stopPropagation?: boolean;
  onConfirm: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onCancel?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  loading = false,
  loadingLabel,
  variant = "danger",
  icon,
  stopPropagation = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const styles = variantStyles[variant];

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
      <AlertDialogContent
        className="rounded-3xl bg-card border-slate-200/90 dark:border-zinc-800 p-5 sm:p-6 gap-5 sm:max-w-[400px] shadow-xl"
        onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
      >
        <AlertDialogHeader className="flex flex-row items-start gap-3.5 text-left sm:text-left p-0 space-y-0">
          <div
            className={cn(
              "size-10 shrink-0 grid place-items-center rounded-full",
              styles.badge
            )}
          >
            {icon ?? <Trash2 className="size-4.5" aria-hidden="true" />}
          </div>
          <div className="min-w-0 space-y-1">
            <AlertDialogTitle className="text-base font-bold tracking-tight">
              {title}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground leading-relaxed">
              {description}
            </AlertDialogDescription>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-4 border-t border-slate-100 dark:border-zinc-800/80">
          <AlertDialogCancel
            disabled={loading}
            className="h-10 rounded-full px-5 text-xs font-semibold mt-0 cursor-pointer"
            onClick={(e) => {
              if (stopPropagation) e.stopPropagation();
              onCancel?.(e);
            }}
          >
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={loading}
            className={cn(
              "h-10 rounded-full px-5 text-xs font-semibold cursor-pointer gap-1.5",
              styles.action
            )}
            onClick={(e) => {
              if (stopPropagation) e.stopPropagation();
              onConfirm(e);
            }}
          >
            {loading && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
            {loading ? loadingLabel ?? confirmLabel : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
