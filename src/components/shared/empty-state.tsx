"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type EmptyStateVariant = "brand" | "muted" | "amber" | "rose";

const badgeVariantClasses: Record<EmptyStateVariant, string> = {
  brand: "bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10",
  muted: "bg-muted text-muted-foreground ring-8 ring-muted/50",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-8 ring-amber-500/5",
  rose: "bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-8 ring-rose-500/5",
};

const pillVariantClasses: Record<EmptyStateVariant, string> = {
  brand: "bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300",
  muted: "bg-muted text-muted-foreground",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  rose: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
};

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  pill?: string;
  action?: React.ReactNode;
  variant?: EmptyStateVariant;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  pill,
  action,
  variant = "brand",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center px-6 py-14 sm:py-16",
        className
      )}
    >
      <div
        className={cn(
          "size-12 rounded-full flex items-center justify-center mb-4 [&_svg]:size-5",
          badgeVariantClasses[variant]
        )}
      >
        {icon}
      </div>
      {pill && (
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold mb-2.5",
            pillVariantClasses[variant]
          )}
        >
          {pill}
        </span>
      )}
      <h3 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
        {title}
      </h3>
      {description && (
        <p className="text-xs text-muted-foreground mt-1 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
