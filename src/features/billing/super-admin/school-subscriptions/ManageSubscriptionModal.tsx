import React from "react";
import Image from "next/image";
import { 
  X, 
  MapPin, 
  ExternalLink, 
  Users, 
  GraduationCap, 
  UserCheck, 
  Crown, 
  RefreshCw, 
  Calendar, 
  Settings2, 
  ShieldCheck, 
  AlertCircle, 
  Loader2 
} from "lucide-react";
import { format } from "date-fns";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { schoolPlanName } from "../../lib/school-subscription";
import { SCHOOL_PLANS } from "@/features/billing/lib/billing-constants";

interface ManageSubscriptionModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editingTenant: any;
  setEditingTenant: React.Dispatch<React.SetStateAction<any>>;
  onSave: () => void;
  onCancelSubscription: () => void;
  isSubmittingAction: boolean;
  isConfirmUpdateOpen: boolean;
  setIsConfirmUpdateOpen: (open: boolean) => void;
  isConfirmCancelOpen: boolean;
  setIsConfirmCancelOpen: (open: boolean) => void;
}

export function ManageSubscriptionModal({
  isOpen,
  onOpenChange,
  editingTenant,
  setEditingTenant,
  onSave,
  onCancelSubscription,
  isSubmittingAction,
  isConfirmUpdateOpen,
  setIsConfirmUpdateOpen,
  isConfirmCancelOpen,
  setIsConfirmCancelOpen,
}: ManageSubscriptionModalProps) {
  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="flex flex-col gap-0 p-0 sm:max-w-4xl md:max-w-[880px] w-[calc(100%-1.5rem)] max-h-[88dvh] overflow-hidden rounded-3xl border border-slate-200/90 dark:border-zinc-800 shadow-2xl bg-card"
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-200/80 dark:border-zinc-800 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-10 sm:size-11 rounded-full bg-slate-100 dark:bg-zinc-800 border border-slate-200/70 dark:border-zinc-700/70 flex items-center justify-center shrink-0 overflow-hidden">
                {editingTenant?.logo ? (
                  <Image
                    src={editingTenant.logo}
                    alt={editingTenant.name || "School"}
                    width={44}
                    height={44}
                    className="object-contain w-full h-full"
                  />
                ) : (
                  <span className="text-slate-600 dark:text-zinc-300 font-semibold text-xs sm:text-sm">
                    {editingTenant?.name ? editingTenant.name.slice(0, 2).toUpperCase() : "SC"}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-foreground truncate leading-tight">
                  Manage Subscription
                </h3>
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {editingTenant?.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <div className="flex items-center gap-2 px-3 h-8.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/60 text-xs">
                <span className="size-1.5 rounded-full bg-emerald-500 shrink-0" />
                <Select
                  value={editingTenant?.status || "active"}
                  onValueChange={(v) => setEditingTenant({ ...editingTenant, status: v })}
                >
                  <SelectTrigger className="h-auto p-0 border-0! rounded-none bg-transparent! hover:bg-transparent! shadow-none! font-semibold text-emerald-700 dark:text-emerald-300 capitalize text-xs focus:ring-0 focus-visible:ring-0 gap-1 w-auto min-w-0 cursor-pointer">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="text-xs rounded-xl">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="trial">Trial Mode</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                {editingTenant?.startDate && (
                  <span className="hidden sm:inline text-[11px] text-emerald-700/70 dark:text-emerald-300/70 border-l border-emerald-500/25 pl-2 whitespace-nowrap tabular-nums">
                    Since {format(new Date(editingTenant.startDate), "MMM d, yyyy")}
                  </span>
                )}
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                onClick={() => onOpenChange(false)}
                aria-label="Close modal"
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
              {/* Left Column: School Overview, Plan, Dates */}
              <div className="flex flex-col gap-3.5">
                <div className="p-4 rounded-2xl border border-border/80 bg-muted/30 flex flex-col gap-3.5">
                  <div className="flex items-center gap-3.5">
                    <div className="relative size-12 sm:size-13 rounded-2xl bg-muted border border-border/80 flex items-center justify-center shrink-0 overflow-hidden">
                      {editingTenant?.logo ? (
                        <Image
                          src={editingTenant.logo}
                          alt={editingTenant.name || "School"}
                          width={52}
                          height={52}
                          className="object-contain w-full h-full"
                        />
                      ) : (
                        <span className="text-foreground/80 font-bold text-base">
                          {editingTenant?.name ? editingTenant.name.slice(0, 2).toUpperCase() : "SC"}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-sm sm:text-[15px] text-foreground truncate">
                        {editingTenant?.name}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs text-muted-foreground font-mono truncate">
                          /{editingTenant?.slug || "school"}
                        </span>
                        {editingTenant?.slug && (
                          <a
                            href={`/${editingTenant.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`/${editingTenant.slug}`}
                            className="text-muted-foreground hover:text-brand dark:hover:text-blue-400 transition-colors shrink-0"
                          >
                            <ExternalLink className="size-3" />
                          </a>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="size-3 shrink-0" />
                        <span>{editingTenant?.address || "Address unavailable"}</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border/60">
                    <div className="bg-card border border-border/70 rounded-xl px-2.5 py-2 flex items-center gap-2">
                      <div className="size-7 rounded-lg bg-brand/10 text-brand dark:text-blue-400 flex items-center justify-center shrink-0">
                        <Users className="size-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground leading-tight tabular-nums">
                          {editingTenant?.studentCount ?? 0}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">Students</p>
                      </div>
                    </div>

                    <div className="bg-card border border-border/70 rounded-xl px-2.5 py-2 flex items-center gap-2">
                      <div className="size-7 rounded-lg bg-brand/10 text-brand dark:text-blue-400 flex items-center justify-center shrink-0">
                        <GraduationCap className="size-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground leading-tight tabular-nums">
                          {editingTenant?.teacherCount ?? 0}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">Teachers</p>
                      </div>
                    </div>

                    <div className="bg-card border border-border/70 rounded-xl px-2.5 py-2 flex items-center gap-2">
                      <div className="size-7 rounded-lg bg-brand/10 text-brand dark:text-blue-400 flex items-center justify-center shrink-0">
                        <UserCheck className="size-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground leading-tight tabular-nums">
                          {editingTenant?.parentCount ?? 0}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">Parents</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Current Plan Card */}
                <div className="p-4 rounded-2xl border border-border/80 bg-muted/30 flex-1 flex flex-col justify-center gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                        <Crown className="size-4.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-muted-foreground">
                          Current Plan
                        </p>
                        <span className="inline-flex items-center mt-0.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold text-xs capitalize">
                          {schoolPlanName(editingTenant?.plan)}
                        </span>
                      </div>
                    </div>

                    <Select
                      value={editingTenant?.plan}
                      onValueChange={(v) => {
                        const selectedPlan = SCHOOL_PLANS.find((p) => p.id === v);
                        if (selectedPlan) {
                          setEditingTenant({
                            ...editingTenant,
                            plan: v,
                            maxStudents: selectedPlan.limits.students,
                            maxTeachers: selectedPlan.limits.teachers,
                            maxParents: selectedPlan.limits.parents,
                            maxClasses: selectedPlan.limits.classes,
                          });
                        } else {
                          setEditingTenant({ ...editingTenant, plan: v });
                        }
                      }}
                    >
                      <SelectTrigger className="h-8.5 px-3 border border-border/80 bg-card text-brand dark:text-blue-300 hover:bg-muted/60 shrink-0 rounded-full gap-1.5 shadow-2xs cursor-pointer [&_svg]:size-3.5 [&_svg]:text-brand dark:[&_svg]:text-blue-300 w-auto">
                        <RefreshCw className="size-3 shrink-0" />
                        <span className="text-xs font-semibold whitespace-nowrap">Change Plan</span>
                      </SelectTrigger>
                      <SelectContent className="text-xs rounded-xl">
                        <SelectItem value="enterprise">Enterprise Plan (custom limits)</SelectItem>
                        {SCHOOL_PLANS.map((plan) => (
                          <SelectItem key={plan.id} value={plan.id}>
                            {plan.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <p className="text-[11px] text-muted-foreground leading-relaxed pl-[52px]">
                    {SCHOOL_PLANS.find((p) => p.id === editingTenant?.plan)?.description?.split(".")[0] || "Custom school subscription"}
                  </p>
                </div>

                {/* License Dates */}
                <div className="grid sm:grid-cols-2 gap-3 items-end">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground pl-1">License Start Date</Label>
                    <div className="h-10 px-3 rounded-full border border-border/80 bg-muted/30 flex items-center justify-center gap-2 text-xs font-semibold text-foreground tabular-nums">
                      <Calendar className="size-3.5 text-muted-foreground shrink-0" />
                      <span>
                        {editingTenant?.startDate
                          ? format(new Date(editingTenant.startDate), "MMM d, yyyy")
                          : "—"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground pl-1">License Expiry Date</Label>
                    <DatePicker
                      className="w-full h-10 justify-center text-center rounded-full border-border/80 bg-muted/30 hover:bg-muted/50 text-foreground font-semibold shadow-none tabular-nums [&_svg]:size-3.5 [&_svg]:text-muted-foreground"
                      date={editingTenant?.endDate ? new Date(editingTenant.endDate) : undefined}
                      onChange={(date) =>
                        setEditingTenant({
                          ...editingTenant,
                          endDate: date ? format(date, "yyyy-MM-dd") : "",
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Right Column: Subscription Limits */}
              <div className="p-4 sm:p-5 rounded-2xl border border-border/80 bg-muted/30 flex flex-col justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-xl bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Settings2 className="size-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-foreground leading-tight">Subscription Limits</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Set maximum limits for different modules</p>
                  </div>
                </div>

                <div className="space-y-2.5 flex-1 flex flex-col justify-center">
                  {[
                    { label: "Max Students", key: "maxStudents", fallback: 100 },
                    { label: "Max Teachers", key: "maxTeachers", fallback: 20 },
                    { label: "Max Parents", key: "maxParents", fallback: 150 },
                    { label: "Max Classes", key: "maxClasses", fallback: 10 },
                  ].map(({ label, key, fallback }) => (
                    <div
                      key={key}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-border/70 bg-card"
                    >
                      <span className="text-xs font-semibold text-foreground">{label}</span>
                      <input
                        type="number" min={0} step={1}
                        className="w-24 h-8 px-3 text-right text-xs font-semibold tabular-nums border border-border/80 rounded-full bg-muted/40 text-foreground outline-none focus:border-brand dark:focus:border-brand transition-colors"
                        value={editingTenant?.[key] ?? fallback}
                        onChange={(e) =>
                          setEditingTenant({ ...editingTenant, [key]: e.target.value })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Full-width Important Information Callout */}
            <div className="hidden sm:flex px-4 py-3 bg-brand/5 dark:bg-brand/10 rounded-2xl border border-brand/20 items-center gap-3">
              <div className="size-6 rounded-full bg-brand/15 text-brand dark:text-blue-400 flex items-center justify-center shrink-0">
                <AlertCircle className="size-3.5" />
              </div>
              <p className="text-xs text-muted-foreground leading-normal">
                <strong className="font-semibold text-foreground">Important Information:</strong>{" "}
                Updating these settings will immediately affect the school&apos;s ability to login and add data.
              </p>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-t border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <Button
              variant="outline"
              className="hidden sm:inline-flex h-10 px-4 rounded-full text-xs font-semibold border-rose-200/90 text-rose-600 dark:text-rose-400 dark:border-rose-900/60 bg-transparent hover:bg-rose-50 dark:hover:bg-rose-950/30 gap-1.5 cursor-pointer"
              onClick={() => setIsConfirmCancelOpen(true)}
            >
              <AlertCircle className="size-3.5" />
              <span>Suspend Subscription</span>
            </Button>

            <div className="grid grid-cols-2 sm:flex items-center gap-2.5 w-full sm:w-auto">
              <Button
                variant="outline"
                className="w-full sm:w-auto h-10 px-5 rounded-full text-xs font-semibold border-slate-200/90 dark:border-zinc-700 bg-card hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                className="w-full sm:w-auto h-10 px-5 rounded-full text-xs font-semibold bg-brand hover:bg-brand/90 text-white gap-2 shadow-xs cursor-pointer"
                onClick={() => setIsConfirmUpdateOpen(true)}
              >
                <ShieldCheck className="size-4 stroke-[2.25]" />
                <span>Update License</span>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Modal: Update License */}
      <Dialog open={isConfirmUpdateOpen} onOpenChange={setIsConfirmUpdateOpen}>
        <DialogContent className="sm:max-w-md p-6 rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-card">
          <div className="flex items-start gap-4">
            <div className="size-10 rounded-2xl bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="size-5" />
            </div>
            <div className="space-y-1.5 flex-1 min-w-0">
              <h4 className="text-base font-bold text-foreground">
                Confirm License Changes
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Are you sure you want to update the subscription limits and license details for <strong className="text-foreground">{editingTenant?.name}</strong>?
              </p>
              <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 text-xs text-muted-foreground space-y-1">
                <p>• Plan: <strong className="text-foreground capitalize">{schoolPlanName(editingTenant?.plan)}</strong></p>
                <p>• Status: <strong className="text-foreground capitalize">{editingTenant?.status}</strong></p>
                <p>• Student Limit: <strong className="text-foreground tabular-nums">{editingTenant?.maxStudents}</strong></p>
              </div>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-end gap-2.5">
            <Button
              variant="outline"
              size="sm"
              disabled={isSubmittingAction}
              className="h-9 px-4 rounded-full text-xs cursor-pointer"
              onClick={() => setIsConfirmUpdateOpen(false)}
            >
              Back
            </Button>
            <Button
              size="sm"
              disabled={isSubmittingAction}
              className="h-9 px-4 rounded-full text-xs bg-brand hover:bg-brand/90 text-white gap-1.5 cursor-pointer"
              onClick={onSave}
            >
              {isSubmittingAction ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="size-3.5" />
                  <span>Confirm & Save</span>
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Modal: Suspend Subscription */}
      <Dialog open={isConfirmCancelOpen} onOpenChange={setIsConfirmCancelOpen}>
        <DialogContent className="sm:max-w-md p-6 rounded-3xl border border-rose-200/80 dark:border-rose-950/60 bg-card">
          <div className="flex items-start gap-4">
            <div className="size-10 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertCircle className="size-5" />
            </div>
            <div className="space-y-1.5 flex-1 min-w-0">
              <h4 className="text-base font-bold text-foreground">
                Suspend Subscription?
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                This will immediately change the status of <strong className="text-foreground">{editingTenant?.name}</strong> to <strong className="text-rose-600 dark:text-rose-400">Suspended</strong>.
              </p>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-end gap-2.5">
            <Button
              variant="outline"
              size="sm"
              disabled={isSubmittingAction}
              className="h-9 px-4 rounded-full text-xs cursor-pointer"
              onClick={() => setIsConfirmCancelOpen(false)}
            >
              Keep Subscription
            </Button>
            <Button
              size="sm"
              variant="destructive"
              disabled={isSubmittingAction}
              className="h-9 px-4 rounded-full text-xs gap-1.5 cursor-pointer"
              onClick={onCancelSubscription}
            >
              {isSubmittingAction ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Suspending…</span>
                </>
              ) : (
                <>
                  <AlertCircle className="size-3.5" />
                  <span>Yes, Suspend Subscription</span>
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
