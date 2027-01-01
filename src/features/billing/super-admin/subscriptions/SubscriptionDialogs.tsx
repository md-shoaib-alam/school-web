import { addMonths, format, parseISO } from "date-fns";
import { PRICE_LOOKUP } from "@/features/billing/parent/subscription/constants";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalendarClock, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { SubscriptionRecord } from "./types";

function termEnd(period: string) {
  return format(addMonths(new Date(), period === "monthly" ? 1 : period === "quarterly" ? 3 : 12), "yyyy-MM-dd");
}

function parentDisplayName(sub: SubscriptionRecord | null | undefined) {
  const parent = sub?.parent as any;
  return parent?.user?.name || parent?.name || "this parent";
}

interface SubscriptionDialogsProps {
  // Create
  createOpen: boolean;
  onCreateOpenChange: (open: boolean) => void;
  createForm: any;
  setCreateForm: any;
  parents: any[];
  onCreateSubmit: () => void;
  processing: boolean;

  // Edit
  editOpen: SubscriptionRecord | null;
  onEditOpenChange: (sub: SubscriptionRecord | null) => void;
  editForm: any;
  setEditForm: any;
  onEditSubmit: () => void;

  // Extend
  extendOpen: SubscriptionRecord | null;
  onExtendOpenChange: (sub: SubscriptionRecord | null) => void;
  extendDays: string;
  setExtendDays: (days: string) => void;
  onExtendSubmit: () => void;

  // Delete
  deleteOpen: SubscriptionRecord | null;
  onDeleteOpenChange: (sub: SubscriptionRecord | null) => void;
  onDeleteConfirm: () => void;
  deleting: boolean;
}

export function SubscriptionDialogs({
  createOpen,
  onCreateOpenChange,
  createForm,
  setCreateForm,
  parents,
  onCreateSubmit,
  processing,
  editOpen,
  onEditOpenChange,
  editForm,
  setEditForm,
  onEditSubmit,
  extendOpen,
  onExtendOpenChange,
  extendDays,
  setExtendDays,
  onExtendSubmit,
  deleteOpen,
  onDeleteOpenChange,
  onDeleteConfirm,
  deleting,
}: SubscriptionDialogsProps) {
  return (
    <>
      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={onCreateOpenChange}>
        <DialogContent className="sm:max-w-[460px] rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-card p-5 sm:p-6 gap-5">
          <DialogHeader className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-2xl bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-400 flex items-center justify-center shrink-0">
                <Plus className="size-5" />
              </div>
              <div className="min-w-0 text-left">
                <DialogTitle className="text-base font-bold text-foreground">
                  Setup New Subscription
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  Manually create a premium plan for a parent.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Parent</Label>
              <Select
                value={createForm.parentId}
                onValueChange={(val) =>
                  setCreateForm((p: any) => ({ ...p, parentId: val }))
                }
              >
                <SelectTrigger className="w-full h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3.5 text-xs focus-visible:border-brand focus-visible:ring-0">
                  <SelectValue placeholder="Select Parent" />
                </SelectTrigger>
                <SelectContent className="rounded-xl text-xs">
                  {parents.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} ({p.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Plan Type</Label>
                <Select
                  value={createForm.planId}
                  onValueChange={(val) => {
                    const selectedPrice = PRICE_LOOKUP[createForm.period || "yearly"]?.[val];
                    setCreateForm((p: any) => ({
                      ...p,
                      planId: val,
                      planName: val.charAt(0).toUpperCase() + val.slice(1),
                      amount: selectedPrice || 0,
                    }));
                  }}
                >
                  <SelectTrigger className="w-full h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3.5 text-xs focus-visible:border-brand focus-visible:ring-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl text-xs">
                    <SelectItem value="basic">Basic</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Period</Label>
                <Select
                  value={createForm.period}
                  onValueChange={(val) => {
                    const selectedPrice = PRICE_LOOKUP[val]?.[createForm.planId];
                    setCreateForm((p: any) => ({ 
                      ...p, 
                      period: val,
                      amount: selectedPrice || p.amount 
                    }));
                  }}
                >
                  <SelectTrigger className="w-full h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3.5 text-xs focus-visible:border-brand focus-visible:ring-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl text-xs">
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Amount (₹)</Label>
                <Input
                  type="number"
                  className="h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3.5 text-xs tabular-nums focus-visible:border-brand focus-visible:ring-0"
                  value={createForm.amount}
                  onChange={(e) =>
                    setCreateForm((p: any) => ({
                      ...p,
                      amount: Number(e.target.value),
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Payment Method</Label>
                <Select
                  value={createForm.paymentMethod}
                  onValueChange={(val) =>
                    setCreateForm((p: any) => ({ ...p, paymentMethod: val }))
                  }
                >
                  <SelectTrigger className="w-full h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3.5 text-xs focus-visible:border-brand focus-visible:ring-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl text-xs">
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="cash">Manual / Cash</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter className="flex-row justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
            <Button
              variant="outline"
              className="h-10 px-5 rounded-full text-xs font-semibold border-slate-200/90 dark:border-zinc-700 cursor-pointer"
              onClick={() => onCreateOpenChange(false)}
              disabled={processing}
            >
              Cancel
            </Button>
            <Button
              className="h-10 px-5 rounded-full text-xs font-semibold bg-brand hover:bg-brand/90 text-white cursor-pointer"
              onClick={onCreateSubmit}
              disabled={processing || !createForm.parentId}
            >
              {processing ? (
                <>
                  <Loader2 className="size-3.5 mr-1.5 animate-spin" /> Creating...
                </>
              ) : (
                "Create Subscription"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editOpen} onOpenChange={(open) => !open && onEditOpenChange(null)}>
        <DialogContent className="sm:max-w-[460px] rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-card p-5 sm:p-6 gap-5">
          <DialogHeader className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-2xl bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-400 flex items-center justify-center shrink-0">
                <Pencil className="size-4.5" />
              </div>
              <div className="min-w-0 text-left">
                <DialogTitle className="text-base font-bold text-foreground">
                  Edit Subscription
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5 truncate">
                  Modify existing plan details for{" "}
                  <span className="font-semibold text-foreground">
                    {parentDisplayName(editOpen)}
                  </span>
                  .
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Plan Name</Label>
                <Select
                  value={editForm.planName.trim().toLowerCase().split(" ")[0]}
                  onValueChange={(val) => {
                    const currentPeriod = editForm.period || "monthly";
                    const selectedPrice = PRICE_LOOKUP[currentPeriod]?.[val];
                    setEditForm((p: any) => ({
                      ...p,
                      status: "active",
                      endDate: termEnd(currentPeriod),
                      planId: val,
                      planName: val.charAt(0).toUpperCase() + val.slice(1) + " Plan",
                      amount: selectedPrice || 0,
                    }));
                  }}
                >
                  <SelectTrigger className="w-full h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3.5 text-xs focus-visible:border-brand focus-visible:ring-0">
                    <SelectValue placeholder="Select Plan" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl text-xs">
                    <SelectItem value="basic">Basic Plan</SelectItem>
                    <SelectItem value="standard">Standard Plan</SelectItem>
                    <SelectItem value="premium">Premium Plan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Period</Label>
                <Select
                  value={editForm.period || "monthly"}
                  onValueChange={(val) => {
                    const currentPlanId = editForm.planName.trim().toLowerCase().split(" ")[0];
                    const selectedPrice = PRICE_LOOKUP[val]?.[currentPlanId];
                        
                    setEditForm((p: any) => ({
                      ...p,
                      period: val,
                      amount: selectedPrice || p.amount,
                      status: "active",
                      endDate: termEnd(val),
                    }));
                  }}
                >
                  <SelectTrigger className="w-full h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3.5 text-xs focus-visible:border-brand focus-visible:ring-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl text-xs">
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Amount (₹)</Label>
                <Input
                  type="number"
                  className="h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3.5 text-xs tabular-nums focus-visible:border-brand focus-visible:ring-0"
                  value={editForm.amount}
                  onChange={(e) =>
                    setEditForm((p: any) => ({
                      ...p,
                      amount: Number(e.target.value),
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Status</Label>
                <Select
                  value={editForm.status}
                  onValueChange={(val) =>
                    setEditForm((p: any) => ({
                      ...p, status: val,
                      endDate: val === "active" && (!p.endDate || p.endDate < format(new Date(), "yyyy-MM-dd"))
                        ? termEnd(p.period) : p.endDate,
                    }))
                  }
                >
                  <SelectTrigger className="w-full h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3.5 text-xs focus-visible:border-brand focus-visible:ring-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl text-xs">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Expiry Date</Label>
                <DatePicker
                  date={editForm.endDate ? parseISO(editForm.endDate) : undefined}
                  onChange={(date) =>
                    setEditForm((p: any) => ({
                      ...p,
                      endDate: date ? format(date, "yyyy-MM-dd") : "",
                    }))
                  }
                  className="w-full h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 text-xs tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Auto Renew</Label>
                <Select
                  value={editForm.autoRenew ? "yes" : "no"}
                  onValueChange={(val) =>
                    setEditForm((p: any) => ({ ...p, autoRenew: val === "yes" }))
                  }
                >
                  <SelectTrigger className="w-full h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 px-3.5 text-xs focus-visible:border-brand focus-visible:ring-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl text-xs">
                    <SelectItem value="yes">Enabled</SelectItem>
                    <SelectItem value="no">Disabled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter className="flex-row justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
            <Button
              variant="outline"
              className="h-10 px-5 rounded-full text-xs font-semibold border-slate-200/90 dark:border-zinc-700 cursor-pointer"
              onClick={() => onEditOpenChange(null)}
              disabled={processing}
            >
              Cancel
            </Button>
            <Button
              className="h-10 px-5 rounded-full text-xs font-semibold bg-brand hover:bg-brand/90 text-white cursor-pointer"
              onClick={onEditSubmit}
              disabled={processing}
            >
              {processing ? (
                <>
                  <Loader2 className="size-3.5 mr-1.5 animate-spin" /> Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Extend Dialog */}
      <Dialog open={!!extendOpen} onOpenChange={(open) => !open && onExtendOpenChange(null)}>
        <DialogContent className="sm:max-w-[420px] rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-card p-5 sm:p-6 gap-5">
          <DialogHeader className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-2xl bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-400 flex items-center justify-center shrink-0">
                <CalendarClock className="size-5" />
              </div>
              <div className="min-w-0 text-left">
                <DialogTitle className="text-base font-bold text-foreground">
                  Extend Validity
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5 truncate">
                  Add extra days for{" "}
                  <span className="font-semibold text-foreground">
                    {parentDisplayName(extendOpen)}
                  </span>
                  .
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2.5">
              <Label className="text-xs font-semibold">Number of days to add</Label>
              <div className="grid grid-cols-3 gap-2">
                {["30", "90", "365"].map((d) => {
                  const active = extendDays === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setExtendDays(d)}
                      className={`h-9 rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer border ${
                        active
                          ? "bg-brand text-white border-brand shadow-2xs"
                          : "bg-slate-50/70 dark:bg-zinc-900/60 text-foreground border-slate-200/90 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {d} Days
                    </button>
                  );
                })}
              </div>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="Custom days..."
                  value={extendDays}
                  onChange={(e) => setExtendDays(e.target.value)}
                  className="h-10 rounded-full border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 pl-4 pr-16 text-xs font-semibold tabular-nums focus-visible:border-brand focus-visible:ring-0"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground font-semibold uppercase tracking-wide pointer-events-none">
                  Days
                </span>
              </div>
            </div>
            <div className="rounded-2xl bg-brand/5 dark:bg-brand/10 p-3.5 border border-brand/20">
              <p className="text-xs text-muted-foreground leading-relaxed">
                This will move the end date forward. The parent will retain all
                current plan benefits.
              </p>
            </div>
          </div>
          <DialogFooter className="flex-row justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
            <Button
              variant="outline"
              className="h-10 px-5 rounded-full text-xs font-semibold border-slate-200/90 dark:border-zinc-700 cursor-pointer"
              onClick={() => onExtendOpenChange(null)}
              disabled={processing}
            >
              Cancel
            </Button>
            <Button
              className="h-10 px-5 rounded-full text-xs font-semibold bg-brand hover:bg-brand/90 text-white cursor-pointer"
              onClick={onExtendSubmit}
              disabled={processing || !extendDays}
            >
              {processing ? (
                <>
                  <Loader2 className="size-3.5 mr-1.5 animate-spin" /> Processing...
                </>
              ) : (
                "Confirm Extension"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteOpen} onOpenChange={(open) => !open && onDeleteOpenChange(null)}>
        <AlertDialogContent className="sm:max-w-[420px] rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-card p-5 sm:p-6 gap-5">
          <AlertDialogHeader className="space-y-2 text-left">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Trash2 className="size-5" />
              </div>
              <AlertDialogTitle className="text-base font-bold text-foreground">
                Delete subscription?
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-xs text-muted-foreground leading-relaxed pt-1">
              This will permanently delete the subscription record for{" "}
              <span className="font-semibold text-foreground">
                {parentDisplayName(deleteOpen)}
              </span>
              . The parent will lose all premium access immediately. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
            <AlertDialogCancel
              disabled={deleting}
              className="h-10 px-5 rounded-full text-xs font-semibold border-slate-200/90 dark:border-zinc-700 cursor-pointer mt-0"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="h-10 px-5 rounded-full text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 border-none cursor-pointer"
              onClick={onDeleteConfirm}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete Permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
