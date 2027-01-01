"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import type { AppUser } from "@/store/use-app-store";

interface ProfileDetailsProps {
  user: AppUser;
  getSchoolUrl: () => string;
}

export function ProfileDetails({
  user,
  getSchoolUrl,
}: ProfileDetailsProps) {
  const schoolUrl = getSchoolUrl();
  const showSchoolCard = user.role !== "super_admin";

  const rowCls =
    "flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6 sm:py-4";
  const labelCls = "text-[11px] font-medium text-muted-foreground";
  const valueCls = "text-sm font-semibold text-foreground break-words";
  const copyCls =
    "rounded-lg bg-muted/50 hover:bg-muted dark:bg-zinc-900 dark:hover:bg-zinc-800 shrink-0";

  return (
    <div
      className={
        showSchoolCard
          ? "grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch"
          : "grid grid-cols-1 gap-4"
      }
    >
      {/* Account Card */}
      <Card className="rounded-3xl border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden py-0 gap-0">
        <CardHeader className="px-5 py-4 sm:px-6 border-b border-slate-100 dark:border-zinc-800/80 space-y-0">
          <CardTitle className="text-sm sm:text-base font-bold tracking-tight">
            Account
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-slate-100 dark:divide-zinc-800/80">
          <div className={rowCls}>
            <div className="min-w-0 space-y-0.5">
              <p className={labelCls}>Full name</p>
              <p className={valueCls}>{user.name}</p>
            </div>
            <CopyButton value={user.name} toastSubject="Name" className={copyCls} />
          </div>

          <div className={rowCls}>
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2">
                <p className={labelCls}>Email</p>
                <Badge
                  variant="outline"
                  className="rounded-full text-[9px] h-4 px-1.5 py-0 border-0 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold"
                >
                  Verified
                </Badge>
              </div>
              <p className="text-sm font-semibold text-foreground break-all sm:truncate">
                {user.email}
              </p>
            </div>
            <CopyButton value={user.email} toastSubject="Email" className={copyCls} />
          </div>

          <div className={rowCls}>
            <div className="min-w-0 space-y-0.5">
              <p className={labelCls}>Mobile number</p>
              <p className={`${valueCls} tabular-nums`}>{user.phone || "Not set"}</p>
            </div>
            <CopyButton value={user.phone || ""} toastSubject="Mobile number" className={copyCls} />
          </div>

          <div className={rowCls}>
            <div className="min-w-0 space-y-0.5">
              <p className={labelCls}>Role</p>
              <p className={`${valueCls} capitalize`}>{user.role.replace("_", " ")}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* School Card */}
      {showSchoolCard && (
        <Card className="rounded-3xl border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xs overflow-hidden py-0 gap-0">
          <CardHeader className="px-5 py-4 sm:px-6 border-b border-slate-100 dark:border-zinc-800/80 space-y-0">
            <CardTitle className="text-sm sm:text-base font-bold tracking-tight">
              School
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-slate-100 dark:divide-zinc-800/80">
            <div className={rowCls}>
              <div className="min-w-0 space-y-0.5">
                <p className={labelCls}>Address</p>
                <p className={valueCls}>{user.address || "Not set"}</p>
              </div>
              <CopyButton value={user.address || ""} toastSubject="Address" className={copyCls} />
            </div>

            {user.role === "admin" && (
              <div className={rowCls}>
                <div className="min-w-0 space-y-0.5">
                  <p className={labelCls}>Portal URL</p>
                  <p className="text-sm font-mono font-semibold text-foreground break-all">
                    {schoolUrl}
                  </p>
                </div>
                <CopyButton value={schoolUrl} toastSubject="School portal URL" className={copyCls} />
              </div>
            )}

            <div className={rowCls}>
              <div className="min-w-0 space-y-0.5">
                <p className={labelCls}>School code</p>
                <p className="text-sm font-mono font-semibold text-foreground truncate">
                  {user.tenantSlug || "N/A"}
                </p>
              </div>
              <CopyButton
                value={user.tenantSlug || ""}
                toastSubject="School code"
                className={copyCls}
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
