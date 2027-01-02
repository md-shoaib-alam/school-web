"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { CalendarEvent, EventFormData, ALL_EVENT_TYPES, EVENT_TYPE_LABELS, TARGET_ROLE_LABELS } from "./types";
import { formatDateISO } from "./utils";

interface CalendarDialogsProps {
  dialogOpen: boolean;
  closeDialog: () => void;
  editingEvent: CalendarEvent | null;
  form: EventFormData;
  updateForm: (k: keyof EventFormData, v: any) => void;
  handleTypeChange: (v: string) => void;
  submitting: boolean;
  handleSubmit: () => void;
  deleteConfirmOpen: boolean;
  setDeleteConfirmOpen: (b: boolean) => void;
  deleting: boolean;
  handleConfirmDelete: () => void;
}

export function CalendarDialogs({
  dialogOpen,
  closeDialog,
  editingEvent,
  form,
  updateForm,
  handleTypeChange,
  submitting,
  handleSubmit,
  deleteConfirmOpen,
  setDeleteConfirmOpen,
  deleting,
  handleConfirmDelete,
}: CalendarDialogsProps) {
  const startDateVal = form.date ? new Date(form.date + "T00:00:00") : undefined;
  const endDateVal = form.endDate ? new Date(form.endDate + "T00:00:00") : undefined;

  return (
    <>
      <Dialog open={dialogOpen} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-[540px] flex flex-col max-h-[90dvh] gap-0 rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-card shadow-2xl p-0 sm:p-0 overflow-hidden mx-auto">
          <DialogHeader className="px-5 py-3.5 sm:px-6 sm:py-4 border-b border-slate-200/80 dark:border-zinc-800 shrink-0 text-left gap-0.5">
            <DialogTitle className="text-base font-bold text-foreground tracking-tight">
              {editingEvent ? "Update Event" : "Create New Event"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {editingEvent ? "Modify the existing schedule details below." : "Add a new holiday, exam, or school event to the calendar."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-5 py-4 sm:px-6 space-y-3.5">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-foreground">Event Title</Label>
              <Input
                value={form.title}
                onChange={(e) => updateForm("title", e.target.value)}
                placeholder="e.g. Annual Sports Meet"
                className="h-10 rounded-full px-4 text-sm bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800 focus-visible:border-brand focus-visible:ring-0"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5" suppressHydrationWarning>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-foreground">Start Date</Label>
                <DatePicker
                  date={startDateVal}
                  onChange={(d) => {
                    const formatted = d ? formatDateISO(d) : "";
                    const newEnd = !d ? "" : (endDateVal && d > endDateVal ? formatted : form.endDate);
                    updateForm("date", formatted);
                    updateForm("endDate", newEnd);
                  }}
                  className="h-10 w-full rounded-full px-4 text-sm bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-foreground">End Date</Label>
                <DatePicker
                  date={endDateVal}
                  onChange={(d) => updateForm("endDate", d ? formatDateISO(d) : "")}
                  className="h-10 w-full rounded-full px-4 text-sm bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800"
                  placeholder="Optional"
                  disabled={(d) => startDateVal ? d < startDateVal : false}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-foreground">Category</Label>
                <Select value={form.type} onValueChange={handleTypeChange}>
                  <SelectTrigger className="w-full data-[size=default]:h-10 rounded-full px-4 text-sm font-normal bg-background dark:bg-zinc-900/60 dark:hover:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 focus-visible:border-brand focus-visible:ring-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl p-1">
                    {ALL_EVENT_TYPES.map((t) => (
                      <SelectItem key={t} value={t} className="rounded-xl text-sm">
                        {EVENT_TYPE_LABELS[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-foreground">Visible To</Label>
                <Select value={form.targetRole} onValueChange={(v) => updateForm("targetRole", v)}>
                  <SelectTrigger className="w-full data-[size=default]:h-10 rounded-full px-4 text-sm font-normal bg-background dark:bg-zinc-900/60 dark:hover:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 focus-visible:border-brand focus-visible:ring-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl p-1">
                    {Object.entries(TARGET_ROLE_LABELS).map(([val, lbl]) => (
                      <SelectItem key={val} value={val} className="rounded-xl text-sm">
                        {lbl}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-foreground">Location</Label>
              <Input
                value={form.location}
                onChange={(e) => updateForm("location", e.target.value)}
                placeholder="e.g. Main Auditorium"
                className="h-10 rounded-full px-4 text-sm bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800 focus-visible:border-brand focus-visible:ring-0"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-foreground">Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => updateForm("description", e.target.value)}
                placeholder="Add more details about this event..."
                className="min-h-[68px] rounded-2xl px-4 py-2.5 text-sm bg-background dark:bg-zinc-900/60 border-slate-200/90 dark:border-zinc-800 focus-visible:border-brand focus-visible:ring-0 resize-none"
              />
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-muted/30">
              <div className="flex flex-col gap-0.5 min-w-0">
                <Label className="text-xs font-semibold text-foreground">Full Day Event</Label>
                <span className="text-[11px] text-muted-foreground">Mark if this event lasts the entire day</span>
              </div>
              <Switch checked={form.allDay} onCheckedChange={(v) => updateForm("allDay", v)} />
            </div>
          </div>

          <DialogFooter className="px-5 py-3.5 sm:px-6 border-t border-slate-200/80 dark:border-zinc-800 shrink-0 grid grid-cols-2 sm:flex sm:flex-row sm:items-center sm:justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={closeDialog}
              className="h-10 rounded-full px-5 font-medium text-sm border-slate-200/90 dark:border-zinc-700 cursor-pointer"
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              className="h-10 rounded-full px-5 bg-brand hover:bg-brand/90 text-brand-foreground font-semibold text-sm shadow-none transition-colors cursor-pointer"
              disabled={submitting}
            >
              {submitting ? <Loader2 className="size-4 animate-spin mr-1.5" /> : null}
              {editingEvent ? "Update Event" : "Add Event"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete Event?"
        description="This action is permanent and cannot be undone. Are you sure?"
        cancelLabel="Discard"
        confirmLabel="Confirm Deletion"
        loading={deleting}
        loadingLabel="Deleting..."
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
