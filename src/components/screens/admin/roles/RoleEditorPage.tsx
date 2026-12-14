"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useParams, useRouter, redirect } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Eye,
  PlusCircle,
  Edit3,
  Trash2,
  Loader2,
  Shield,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";
import { ScreenSkeleton } from "@/components/ui/full-page-skeleton";
import {
  useCustomRoles,
  useCreateCustomRole,
  useUpdateCustomRole,
} from "@/lib/graphql/hooks";
import {
  COLOR_PRESETS,
  PERMISSION_MODULES,
  PERMISSION_ACTIONS,
  ROLE_TEMPLATES,
} from "./constants";
import type { RoleRecord, RoleTemplate } from "./types";

const ACTION_META = [
  { key: "view", label: "View", icon: Eye },
  { key: "create", label: "Create", icon: PlusCircle },
  { key: "edit", label: "Edit", icon: Edit3 },
  { key: "delete", label: "Delete", icon: Trash2 },
] as const;

const emptySubscribe = () => () => {};
function useHydrated() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

function parsePermissions(raw: any): Record<string, string[]> {
  if (!raw) return {};
  if (typeof raw === "string") {
    try {
      if (raw !== "[object Object]") return JSON.parse(raw || "{}");
    } catch {
      return {};
    }
    return {};
  }
  return raw;
}

export function RoleEditorPage({
  mode,
  roleId,
}: {
  mode: "create" | "edit";
  roleId?: string;
}) {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const hydrated = useHydrated();
  const currentUser = useAppStore((s) => s.currentUser);
  const currentTenantId = useAppStore((s) => s.currentTenantId);

  const { data: rolesData = [], isLoading: loadingRoles } = useCustomRoles(currentTenantId || undefined);
  const { mutateAsync: createRole } = useCreateCustomRole();
  const { mutateAsync: updateRole } = useUpdateCustomRole();

  const editingRole: RoleRecord | null = useMemo(() => {
    if (mode !== "edit" || !roleId) return null;
    return (rolesData as RoleRecord[]).find((r) => r.id === roleId) || null;
  }, [mode, roleId, rolesData]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#0D9488");
  const [permissions, setPermissions] = useState<Record<string, string[]>>({});
  const [initialized, setInitialized] = useState(mode === "create");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (mode === "edit" && editingRole && !initialized) {
      setName(editingRole.name);
      setDescription(editingRole.description || "");
      setColor(editingRole.color || "#0D9488");
      setPermissions(parsePermissions(editingRole.permissions));
      setInitialized(true);
    }
  }, [mode, editingRole, initialized]);

  if (!hydrated) return <ScreenSkeleton />;
  if (!currentUser) redirect("/login");
  if (currentUser.role !== "admin" && currentUser.role !== "super_admin") {
    const tid = currentUser.tenantSlug || currentUser.tenantId || slug;
    redirect(`/${tid}/dashboard`);
  }

  if (mode === "edit" && loadingRoles && !editingRole) {
    return <ScreenSkeleton />;
  }

  if (mode === "edit" && !loadingRoles && !editingRole) {
    return (
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-3">
        <p className="text-sm font-semibold text-foreground">Role not found</p>
        <Button
          onClick={() => router.push(`/${slug}/roles`)}
          className="rounded-full h-9 px-4 text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white"
        >
          Back to Roles
        </Button>
      </div>
    );
  }

  const togglePermission = (moduleKey: string, action: string) => {
    setPermissions((prev) => {
      const current = prev[moduleKey] || [];
      const updated = current.includes(action)
        ? current.filter((a) => a !== action)
        : [...current, action];
      return { ...prev, [moduleKey]: updated };
    });
  };

  const toggleRowAll = (moduleKey: string) => {
    setPermissions((prev) => {
      const current = prev[moduleKey] || [];
      const allSelected = PERMISSION_ACTIONS.every((a) => current.includes(a));
      return { ...prev, [moduleKey]: allSelected ? [] : [...PERMISSION_ACTIONS] };
    });
  };

  const handleSelectAll = () => {
    const next: Record<string, string[]> = {};
    PERMISSION_MODULES.forEach((m) => {
      next[m.key] = [...PERMISSION_ACTIONS];
    });
    setPermissions(next);
  };

  const handleClearAll = () => setPermissions({});

  const applyTemplate = (template: RoleTemplate) => {
    setName(template.name);
    setDescription(template.description);
    setColor(template.color);
    setPermissions({ ...template.permissions });
  };

  const totalPermissions = Object.values(permissions).flat().length;

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Role name is required");
      return;
    }
    if (!currentTenantId) return;

    setSaving(true);
    try {
      if (mode === "edit" && editingRole) {
        await updateRole({
          id: editingRole.id,
          name: name.trim(),
          description: description.trim(),
          color,
          permissions,
        });
        toast.success(`Updated "${name.trim()}"`);
      } else {
        await createRole({
          tenantId: currentTenantId,
          name: name.trim(),
          description: description.trim(),
          color,
          permissions,
        });
        toast.success(`Created "${name.trim()}"`);
      }
      router.push(`/${slug}/roles`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save role");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-10">
      {/* Top Pill Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => router.push(`/${slug}/roles`)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer group"
          >
            <ArrowLeft className="size-3.5 text-[#0D9488] transition-transform group-hover:-translate-x-0.5" />
            <span>Back</span>
          </button>

          <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 shadow-2xs">
            <span className="grid size-5 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
              <Shield className="size-3.5" />
            </span>
            <h1 className="text-[13px] sm:text-[14px] font-bold tracking-tight leading-none text-slate-900 dark:text-zinc-50 whitespace-nowrap">
              {mode === "edit" ? `Edit Role` : "Create Role"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/${slug}/roles`)}
            disabled={saving}
            className="h-9 rounded-full px-4 text-xs font-medium cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() => void handleSave()}
            disabled={saving || !name.trim()}
            className="h-9 rounded-full px-5 text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white gap-1.5 shadow-xs cursor-pointer"
          >
            {saving && <Loader2 className="size-3.5 animate-spin" />}
            {mode === "edit" ? "Save Changes" : "Create Role"}
          </Button>
        </div>
      </div>

      {/* Quick Starter Templates (Create Mode) */}
      {mode === "create" && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 sm:p-4 shadow-2xs space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
            <Sparkles className="size-3.5" />
            <span>Quick Templates</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ROLE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.name}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-800/50 hover:border-[#0D9488]/40 hover:bg-[#E6F4F1]/60 dark:hover:bg-[#0D9488]/15 px-3 py-1.5 text-xs font-medium text-foreground transition-colors cursor-pointer"
              >
                <span
                  className="size-2 rounded-full shrink-0"
                  style={{ backgroundColor: tpl.color }}
                />
                {tpl.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px] gap-4 sm:gap-5 items-start">
        {/* Left: Permission Matrix */}
        <Card className="min-w-0 order-2 lg:order-1 py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 flex flex-row flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-bold">Permissions</CardTitle>
              <span className="inline-flex items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums">
                {totalPermissions} selected
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                className="h-7.5 rounded-full px-3 text-[11px] font-semibold border-[#0D9488]/30 text-[#0D9488] hover:bg-[#E6F4F1] cursor-pointer"
              >
                Select All
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearAll}
                className="h-7.5 rounded-full px-3 text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Clear
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {/* Mobile Card Toggles (< sm) */}
            <div className="sm:hidden divide-y divide-slate-100 dark:divide-zinc-800/80">
              {PERMISSION_MODULES.map((mod) => {
                const modPerms = permissions[mod.key] || [];
                return (
                  <div key={mod.key} className="p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                          {mod.icon}
                        </div>
                        <span className="font-semibold text-sm text-foreground truncate">{mod.label}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleRowAll(mod.key)}
                        className="text-[11px] font-semibold text-[#0D9488] shrink-0"
                      >
                        {PERMISSION_ACTIONS.every((a) => modPerms.includes(a)) ? "None" : "All"}
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {ACTION_META.map(({ key, label }) => {
                        const checked = modPerms.includes(key);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => togglePermission(mod.key, key)}
                            className={cn(
                              "h-8 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer",
                              checked
                                ? "bg-[#0D9488] text-white border-[#0D9488]"
                                : "bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700"
                            )}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Matrix Table (>= sm) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 dark:bg-zinc-800/40 border-b border-slate-100 dark:border-zinc-800">
                  <tr>
                    <th className="px-4 xl:px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                      Module
                    </th>
                    {ACTION_META.map(({ key, label, icon: Icon }) => (
                      <th
                        key={key}
                        className="w-16 xl:w-20 px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400"
                      >
                        <div className="inline-flex flex-col items-center gap-0.5">
                          <Icon className="size-3.5 text-[#0D9488]" />
                          <span>{label}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                  {PERMISSION_MODULES.map((mod) => {
                    const modPerms = permissions[mod.key] || [];
                    return (
                      <tr
                        key={mod.key}
                        className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                      >
                        <td className="px-4 xl:px-5 py-3">
                          <button
                            type="button"
                            onClick={() => toggleRowAll(mod.key)}
                            className="flex items-center gap-3 text-left group cursor-pointer max-w-full"
                            title="Toggle all permissions for this module"
                          >
                            <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                              {mod.icon}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-sm text-foreground group-hover:text-[#0D9488] transition-colors">
                                {mod.label}
                              </p>
                              <p className="text-[11px] text-muted-foreground truncate max-w-[200px] xl:max-w-xs">
                                {mod.desc}
                              </p>
                            </div>
                          </button>
                        </td>
                        {ACTION_META.map(({ key }) => {
                          const checked = modPerms.includes(key);
                          return (
                            <td key={key} className="px-2 py-3 text-center">
                              <button
                                type="button"
                                onClick={() => togglePermission(mod.key, key)}
                                aria-label={`${mod.label} ${key}`}
                                className={cn(
                                  "size-6 rounded-lg border inline-flex items-center justify-center transition-all cursor-pointer",
                                  checked
                                    ? "bg-[#0D9488] border-[#0D9488] text-white shadow-2xs"
                                    : "bg-white dark:bg-zinc-900 border-slate-300 dark:border-zinc-700 hover:border-[#0D9488]/60"
                                )}
                              >
                                {checked && <Check className="size-3.5 stroke-[3]" />}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Right: Role Details & Preview */}
        <Card className="order-1 lg:order-2 py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden lg:sticky lg:top-4">
          <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50">
            <CardTitle className="text-sm font-bold">Role Details</CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="role-name" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Role Name *
              </Label>
              <Input
                id="role-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Finance Manager"
                className="h-9.5 rounded-full px-4 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="role-desc" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Description
                </Label>
                <span className="text-[10.5px] text-muted-foreground tabular-nums">
                  {description.length}/300
                </span>
              </div>
              <Textarea
                id="role-desc"
                value={description}
                maxLength={300}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of responsibilities..."
                rows={3}
                className="rounded-2xl text-xs sm:text-sm resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Badge Color
              </Label>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((preset) => {
                  const active = color === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setColor(preset)}
                      title={preset}
                      className={cn(
                        "size-8 rounded-full flex items-center justify-center transition-transform cursor-pointer",
                        active && "ring-2 ring-offset-2 ring-[#0D9488] scale-105"
                      )}
                      style={{ backgroundColor: preset }}
                    >
                      {active && <Check className="size-4 text-white stroke-[2.5]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
              <span className="text-[11px] font-medium text-muted-foreground">Preview</span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white"
                style={{ backgroundColor: color }}
              >
                <Shield className="size-3" />
                {name.trim() || "Role Name"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
