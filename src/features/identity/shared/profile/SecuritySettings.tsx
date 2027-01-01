"use client";

import { usePreference, useDashboardLayout } from "@/hooks/use-preference";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sun, Moon, Laptop, Lock, KeyRound, PanelLeftOpen, PanelLeftClose, LayoutDashboard, Zap } from "lucide-react";
import { useAppStore } from "@/store/use-app-store";

interface SecuritySettingsProps {
  theme: string | undefined;
  setTheme: (theme: string) => void;
  onPasswordChange: () => void;
  userRole: string;
}

export function SecuritySettings({ theme, setTheme, onPasswordChange, userRole }: SecuritySettingsProps) {
  const { setSidebarOpen } = useAppStore();
  const sidebarPref = usePreference("schoolsaas_staff_sidebar_preference", "schoolsaas_staff_sidebar_pref_changed", "disabled");
  const dashboardPref = useDashboardLayout(userRole === "staff" ? "minimal" : "comprehensive");

  const handleSidebarPrefChange = (pref: string) => {

    if (typeof window !== "undefined") {
      localStorage.setItem("schoolsaas_staff_sidebar_preference", pref);
      window.dispatchEvent(new CustomEvent("schoolsaas_staff_sidebar_pref_changed", { detail: pref }));
    }
    setSidebarOpen(pref === "enabled");
  };

  const handleDashboardPrefChange = (pref: string) => {

    if (typeof window !== "undefined") {
      localStorage.setItem("schoolsaas_dashboard_layout_preference", pref);
      window.dispatchEvent(new CustomEvent("schoolsaas_dashboard_layout_pref_changed", { detail: pref }));
    }
  };

  const optionCls = (active: boolean) =>
    active
      ? "h-auto py-3 px-4 flex flex-col sm:flex-row gap-2 sm:gap-2.5 rounded-2xl justify-center sm:justify-start items-center font-semibold border border-brand dark:border-brand bg-brand/[0.08] text-brand dark:bg-brand/20 dark:text-blue-300 hover:bg-brand/[0.12] dark:hover:bg-brand/25 transition-colors cursor-pointer"
      : "h-auto py-3 px-4 flex flex-col sm:flex-row gap-2 sm:gap-2.5 rounded-2xl justify-center sm:justify-start items-center font-semibold border border-slate-200 dark:border-zinc-800 bg-card dark:bg-zinc-900/50 hover:bg-muted/60 dark:hover:bg-zinc-800/60 text-foreground transition-colors cursor-pointer";

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
        {/* Appearance Card */}
        <Card className="rounded-3xl border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden py-0 gap-0">
          <CardHeader className="px-5 py-4 sm:px-6 border-b border-slate-100 dark:border-zinc-800/80 space-y-0.5">
            <CardTitle className="text-sm sm:text-base font-bold tracking-tight">Appearance</CardTitle>
            <CardDescription className="text-xs">Choose your workspace theme</CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={optionCls(theme === "light") + " sm:justify-center"}
              >
                <Sun className="size-4 text-amber-500 shrink-0" />
                <span className="text-xs">Light</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={optionCls(theme === "dark") + " sm:justify-center"}
              >
                <Moon className="size-4 text-brand dark:text-blue-400 shrink-0" />
                <span className="text-xs">Dark</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme("system")}
                className={optionCls(theme === "system") + " sm:justify-center"}
              >
                <Laptop className="size-4 text-muted-foreground shrink-0" />
                <span className="text-xs">System</span>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Dashboard Style Card */}
        {(userRole === "admin" || userRole === "teacher" || userRole === "parent") && (
          <Card className="rounded-3xl border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden py-0 gap-0">
            <CardHeader className="px-5 py-4 sm:px-6 border-b border-slate-100 dark:border-zinc-800/80 space-y-0.5">
              <CardTitle className="text-sm sm:text-base font-bold tracking-tight">Dashboard Style</CardTitle>
              <CardDescription className="text-xs">Select your homepage layout</CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDashboardPrefChange("comprehensive")}
                  className={optionCls(dashboardPref === "comprehensive") + " sm:justify-start text-center sm:text-left"}
                >
                  <LayoutDashboard className="size-4 text-brand dark:text-blue-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold leading-tight">Comprehensive</p>
                    <p className="text-[10px] opacity-75 font-normal truncate hidden sm:block">Stats & widgets</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleDashboardPrefChange("minimal")}
                  className={optionCls(dashboardPref === "minimal") + " sm:justify-start text-center sm:text-left"}
                >
                  <Zap className="size-4 text-amber-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold leading-tight">Minimal</p>
                    <p className="text-[10px] opacity-75 font-normal truncate hidden sm:block">Quick actions</p>
                  </div>
                </button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Sidebar Preference Card for Staff */}
        {userRole === "staff" && (
          <Card className="rounded-3xl border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden py-0 gap-0">
            <CardHeader className="px-5 py-4 sm:px-6 border-b border-slate-100 dark:border-zinc-800/80 space-y-0.5">
              <CardTitle className="text-sm sm:text-base font-bold tracking-tight">Sidebar Mode</CardTitle>
              <CardDescription className="text-xs">Default sidebar state</CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSidebarPrefChange("disabled")}
                  className={optionCls(sidebarPref === "disabled") + " sm:justify-start text-center sm:text-left"}
                >
                  <PanelLeftClose className="size-4 text-brand dark:text-blue-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold leading-tight">Minimized</p>
                    <p className="text-[10px] opacity-75 font-normal truncate hidden sm:block">More workspace</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleSidebarPrefChange("enabled")}
                  className={optionCls(sidebarPref === "enabled") + " sm:justify-start text-center sm:text-left"}
                >
                  <PanelLeftOpen className="size-4 text-brand dark:text-blue-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold leading-tight">Expanded</p>
                    <p className="text-[10px] opacity-75 font-normal truncate hidden sm:block">Links visible</p>
                  </div>
                </button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Security Card */}
      <Card className="rounded-3xl border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden py-0 gap-0">
        <CardContent className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-5 py-4 sm:px-6 sm:py-5">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2">
              <Lock className="size-4 text-brand dark:text-blue-400 shrink-0" />
              <h4 className="text-sm font-bold tracking-tight text-foreground">Password</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Update your account password regularly to keep your session secure.
            </p>
          </div>
          <Button
            onClick={onPasswordChange}
            className="w-full sm:w-auto h-9.5 px-5 bg-brand hover:bg-brand/90 text-white font-semibold rounded-full flex items-center justify-center gap-2 text-xs shrink-0 cursor-pointer"
          >
            <KeyRound className="size-3.5" /> Change Password
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
