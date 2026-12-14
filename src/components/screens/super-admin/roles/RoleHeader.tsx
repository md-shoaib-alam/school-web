"use client";

import { Button } from "@/components/ui/button";
import { Plus, LayoutGrid, UserCheck, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoleHeaderProps {
  onCreateRole: () => void;
  activeTab: "templates" | "roles";
  onTabChange: (tab: "templates" | "roles") => void;
  roleCount?: number;
}

export function RoleHeader({
  onCreateRole,
  activeTab,
  onTabChange,
  roleCount,
}: RoleHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
          <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
            <Shield className="size-3.5" />
          </span>
          <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
            Platform Roles
          </h1>
          {typeof roleCount === "number" && (
            <span className="inline-flex items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] px-2 py-0.5 text-[10.5px] font-semibold tabular-nums leading-none">
              {roleCount}
            </span>
          )}
        </div>

        {/* Pill Segmented Tabs */}
        <div className="inline-flex items-center h-9 p-0.5 rounded-full bg-slate-100/90 dark:bg-zinc-800/80 border border-slate-200/70 dark:border-zinc-700/70">
          <button
            type="button"
            onClick={() => onTabChange("templates")}
            className={cn(
              "h-8 rounded-full text-xs font-medium px-3.5 cursor-pointer transition-all flex items-center gap-1.5",
              activeTab === "templates"
                ? "bg-white dark:bg-zinc-900 text-[#0F766E] dark:text-[#2DD4BF] shadow-2xs font-semibold"
                : "text-slate-600 dark:text-zinc-400 hover:text-foreground"
            )}
          >
            <LayoutGrid className="size-3.5" />
            <span>Templates</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange("roles")}
            className={cn(
              "h-8 rounded-full text-xs font-medium px-3.5 cursor-pointer transition-all flex items-center gap-1.5",
              activeTab === "roles"
                ? "bg-white dark:bg-zinc-900 text-[#0F766E] dark:text-[#2DD4BF] shadow-2xs font-semibold"
                : "text-slate-600 dark:text-zinc-400 hover:text-foreground"
            )}
          >
            <UserCheck className="size-3.5" />
            <span>Your Roles</span>
          </button>
        </div>
      </div>

      <Button
        onClick={onCreateRole}
        className="w-full sm:w-auto bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold h-9 px-4 rounded-full gap-1.5 shadow-xs transition-all shrink-0 cursor-pointer"
      >
        <Plus className="size-3.5 stroke-[2.5]" />
        <span>Create Role</span>
      </Button>
    </div>
  );
}
