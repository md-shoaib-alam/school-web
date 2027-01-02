"use client";

import * as React from "react";
import { MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type RowActionTone = "default" | "brand" | "emerald" | "amber" | "danger";

export interface RowActionItem {
  label: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  disabled?: boolean;
  hidden?: boolean;
  destructive?: boolean;
  separatorBefore?: boolean;
  tone?: RowActionTone;
}

const iconToneClasses: Record<RowActionTone, string> = {
  default: "text-muted-foreground",
  brand: "text-brand dark:text-blue-400",
  emerald: "text-emerald-500",
  amber: "text-amber-500",
  danger: "text-rose-600 dark:text-rose-400",
};

export interface RowActionsMenuProps {
  ariaLabel: string;
  items: RowActionItem[];
  align?: "start" | "center" | "end";
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
}

export function RowActionsMenu({
  ariaLabel,
  items,
  align = "end",
  className,
  triggerClassName,
  contentClassName,
}: RowActionsMenuProps) {
  const visibleItems = items.filter((item) => !item.hidden);
  if (visibleItems.length === 0) return null;

  return (
    <div className={cn("inline-flex justify-end", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={ariaLabel}
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0",
              triggerClassName
            )}
          >
            <MoreVertical className="size-4" aria-hidden="true" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align={align}
          className={cn(
            "w-44 rounded-2xl border-slate-200/90 dark:border-zinc-800 p-1.5 shadow-lg",
            contentClassName
          )}
        >
          {visibleItems.map((item, idx) => {
            const isDanger = item.destructive || item.tone === "danger";
            const tone: RowActionTone = isDanger ? "danger" : item.tone ?? "default";
            return (
              <React.Fragment key={item.label}>
                {item.separatorBefore && idx > 0 && <DropdownMenuSeparator className="my-1" />}
                <DropdownMenuItem
                  disabled={item.disabled}
                  onSelect={item.onSelect}
                  className={cn(
                    "rounded-xl px-2.5 py-2 gap-2.5 text-[13px] font-medium cursor-pointer",
                    isDanger &&
                      "text-rose-600 focus:text-rose-600 dark:text-rose-400 dark:focus:text-rose-400 focus:bg-rose-500/10"
                  )}
                >
                  {item.icon && (
                    <span className={cn("inline-flex shrink-0 [&_svg]:size-4", iconToneClasses[tone])}>
                      {item.icon}
                    </span>
                  )}
                  <span className="truncate">{item.label}</span>
                </DropdownMenuItem>
              </React.Fragment>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
