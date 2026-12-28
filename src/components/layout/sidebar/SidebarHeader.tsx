"use client";

import { Button } from "@/components/ui/button";
import { GraduationCap, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AppUser } from "@/store/use-app-store";

interface SidebarHeaderProps {
  isSuperAdmin: boolean;
  isModernUI?: boolean;
  sidebarOpen: boolean;
  tenantLogo: string | null;
  tenantName: string | null;
  currentUser: AppUser;
  onToggle: () => void;
}

export function SidebarHeader({
  isSuperAdmin,
  isModernUI = true,
  sidebarOpen,
  tenantLogo,
  tenantName,
  currentUser,
  onToggle,
}: SidebarHeaderProps) {
  return (
    <div
      className={cn(
        "relative min-h-14 sm:min-h-16 py-2 flex items-center border-b bg-sidebar overflow-hidden px-3.5 transition-all duration-300 ease-spring",
        isModernUI ? "" : "mt-3 mb-2 bg-card border shadow-sm mx-3 p-3 rounded-xl"
      )}
    >
      {/* Brand logo + School name: smoothly shrinks and fades on collapse without snapping */}
      <div
        className={cn(
          "flex items-center gap-2.5 min-w-0 transition-all duration-300 ease-spring overflow-hidden",
          sidebarOpen
            ? "flex-1 opacity-100 max-w-[210px]"
            : "w-0 max-w-0 opacity-0 pointer-events-none"
        )}
      >
        <div
          className={cn(
            "size-9 rounded-xl flex items-center justify-center text-white shadow-2xs overflow-hidden shrink-0",
            isSuperAdmin
              ? "bg-gradient-to-br from-brand to-indigo-700 shadow-brand/20"
              : "border border-border/60 bg-white dark:border-white/10 dark:bg-zinc-800/80",
          )}
        >
          {!isSuperAdmin ? (
            <img
              src={tenantLogo || currentUser?.tenantLogo || "/test.webp"}
              alt={tenantName || "School Logo"}
              className="size-full object-cover"
              loading="eager"
            />
          ) : (
            <GraduationCap className="size-5 text-white" />
          )}
        </div>

        <div className="min-w-0 flex-1 pr-1">
          <h2
            title={
              isSuperAdmin
                ? "SchoolConnect"
                : tenantName || currentUser?.tenantName || "Demo Academy"
            }
            className={cn(
              "font-semibold text-[13px] tracking-tight leading-snug line-clamp-2",
              isSuperAdmin
                ? "text-brand"
                : "text-foreground",
            )}
          >
            {isSuperAdmin
              ? "SchoolConnect"
              : tenantName || currentUser?.tenantName || "Demo Academy"}
          </h2>
        </div>
      </div>

      {/* Collapse / Expand toggle button: smoothly slides into center in collapsed rail */}
      <div
        className={cn(
          "flex items-center justify-center shrink-0 transition-all duration-300 ease-spring",
          sidebarOpen ? "ml-auto" : "mx-auto"
        )}
      >
        <Button
          variant="ghost"
          size="icon"
          aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          className="size-7.5 shrink-0 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer"
          onClick={onToggle}
        >
          {sidebarOpen ? (
            <PanelLeftClose className="size-4" />
          ) : (
            <PanelLeftOpen className="size-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
