"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Crown, KeyRound, LogOut, ChevronRight } from "lucide-react";
import type { UserRole } from "@/store/use-app-store";

interface QuickActionsProps {
  role: UserRole;
  onPasswordChange: () => void;
  onLogout: () => void;
  onSubscriptionClick: () => void;
}

export function QuickActions({ role, onPasswordChange, onLogout, onSubscriptionClick }: QuickActionsProps) {
  return (
    <Card className="rounded-2xl border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden py-0 gap-0">
      <CardHeader className="px-4 py-3.5 sm:px-5 border-b border-slate-100 dark:border-zinc-800/80 space-y-0">
        <CardTitle className="text-sm sm:text-base font-bold tracking-tight">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="p-1.5 divide-y divide-slate-100 dark:divide-zinc-800/80">
        {(role === "admin" || role === "parent") && (
          <button
            type="button"
            onClick={onSubscriptionClick}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-muted/60 transition-colors text-left cursor-pointer group"
          >
            <Crown className="size-4 text-amber-500 shrink-0" />
            <span className="flex-1 text-sm font-medium text-foreground">My Subscription</span>
            <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>
        )}

        <button
          type="button"
          onClick={onPasswordChange}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-muted/60 transition-colors text-left cursor-pointer group"
        >
          <KeyRound className="size-4 text-brand dark:text-blue-400 shrink-0" />
          <span className="flex-1 text-sm font-medium text-foreground">Change Password</span>
          <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-rose-500/10 transition-colors text-left cursor-pointer group"
        >
          <LogOut className="size-4 text-rose-600 dark:text-rose-400 shrink-0" />
          <span className="flex-1 text-sm font-medium text-rose-600 dark:text-rose-400">Log Out Account</span>
          <ChevronRight className="size-4 text-rose-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
        </button>
      </CardContent>
    </Card>
  );
}
