"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

interface SubjectDialogsProps {
  createOpen: boolean;
  setCreateOpen: (open: boolean) => void;
  form: any;
  setForm: (v: any) => void;
  classes: any[];
  teachers: any[];
  onCreate: () => void;
  creating: boolean;

  editOpen: boolean;
  setEditOpen: (open: boolean) => void;
  editForm: any;
  setEditForm: (v: any) => void;
  onEdit: () => void;
  updating: boolean;

  deleteOpen: boolean;
  setDeleteOpen: (open: boolean) => void;
  deleteTarget: any;
  onDelete: () => void;
}

function SubjectFormFields({ value, onChange, classes, teachers }: any) {
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="grid gap-1.5">
          <Label className="text-sm font-semibold text-foreground">
            Subject Name <span className="text-red-500">*</span>
          </Label>
          <Input
            value={value.name}
            onChange={(e) => onChange({ ...value, name: e.target.value })}
            placeholder="e.g. Mathematics"
            className="h-10 rounded-full border-border bg-muted px-4 text-sm font-medium focus-visible:ring-0 focus-visible:border-brand dark:focus-visible:border-brand"
          />
        </div>
        <div className="grid gap-1.5">
          <Label className="text-sm font-semibold text-foreground">
            Subject Code <span className="text-red-500">*</span>
          </Label>
          <Input
            value={value.code}
            onChange={(e) => onChange({ ...value, code: e.target.value })}
            placeholder="e.g. MATH-101"
            className="h-10 rounded-full border-border bg-muted px-4 text-sm font-medium focus-visible:ring-0 focus-visible:border-brand dark:focus-visible:border-brand"
          />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label className="text-sm font-semibold text-foreground">
          Class <span className="text-red-500">*</span>
        </Label>
        <Select
          value={value.classId}
          onValueChange={(v) => onChange({ ...value, classId: v })}
        >
          <SelectTrigger className="w-full h-10 rounded-full border-border bg-muted px-4 text-sm font-medium focus-visible:ring-0 focus-visible:border-brand dark:focus-visible:border-brand">
            <SelectValue placeholder="Select class" />
          </SelectTrigger>
          <SelectContent className="rounded-2xl">
            {(classes || []).map((c: any) => (
              <SelectItem key={c.id} value={c.id} className="rounded-xl">
                {c.name} - {c.section}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-1.5">
        <Label className="text-sm font-semibold text-foreground">
          Teacher <span className="text-xs font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Select
          value={value.teacherId}
          onValueChange={(v) =>
            onChange({ ...value, teacherId: v === "none" ? "" : v })
          }
        >
          <SelectTrigger className="w-full h-10 rounded-full border-border bg-muted px-4 text-sm font-medium focus-visible:ring-0 focus-visible:border-brand dark:focus-visible:border-brand">
            <SelectValue placeholder="Select teacher" />
          </SelectTrigger>
          <SelectContent className="rounded-2xl">
            <SelectItem
              value="none"
              className="rounded-xl text-muted-foreground italic font-medium"
            >
              None (Unassigned)
            </SelectItem>
            {(teachers || []).map((t: any) => (
              <SelectItem key={t.id} value={t.id} className="rounded-xl">
                {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export function SubjectDialogs({
  createOpen, setCreateOpen, form, setForm, classes, teachers, onCreate, creating,
  editOpen, setEditOpen, editForm, setEditForm, onEdit, updating,
  deleteOpen, setDeleteOpen, deleteTarget, onDelete
}: SubjectDialogsProps) {
  return (
    <>
      {/* Create Subject Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[520px] max-h-[90dvh] overflow-y-auto rounded-3xl bg-card p-5 sm:p-7 gap-5">
          <DialogHeader className="text-left">
            <DialogTitle className="text-lg font-bold tracking-tight">Add New Subject</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">Create a new subject and assign it to a class</DialogDescription>
          </DialogHeader>
          <SubjectFormFields value={form} onChange={setForm} classes={classes} teachers={teachers} />
          <DialogFooter className="flex-row justify-end gap-2 pt-1">
            <Button variant="outline" onClick={() => setCreateOpen(false)} className="h-10 rounded-full px-5 font-semibold text-xs sm:text-sm cursor-pointer">
              Cancel
            </Button>
            <Button onClick={onCreate} disabled={creating} className="h-10 rounded-full px-5 bg-brand hover:bg-brand/90 text-brand-foreground font-semibold text-xs sm:text-sm cursor-pointer">
              {creating && <Loader2 className="size-4 animate-spin" />}
              {creating ? "Creating..." : "Create Subject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Subject Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[520px] max-h-[90dvh] overflow-y-auto rounded-3xl bg-card p-5 sm:p-7 gap-5">
          <DialogHeader className="text-left">
            <DialogTitle className="text-lg font-bold tracking-tight">Edit Subject</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">Update subject details</DialogDescription>
          </DialogHeader>
          <SubjectFormFields value={editForm} onChange={setEditForm} classes={classes} teachers={teachers} />
          <DialogFooter className="flex-row justify-end gap-2 pt-1">
            <Button variant="outline" onClick={() => setEditOpen(false)} className="h-10 rounded-full px-5 font-semibold text-xs sm:text-sm cursor-pointer">
              Cancel
            </Button>
            <Button onClick={onEdit} disabled={updating} className="h-10 rounded-full px-5 bg-brand hover:bg-brand/90 text-brand-foreground font-semibold text-xs sm:text-sm cursor-pointer">
              {updating && <Loader2 className="size-4 animate-spin" />}
              {updating ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Subject</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteTarget?.name}</strong> ({deleteTarget?.code})? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction className="rounded-full bg-red-600 hover:bg-red-700 text-white" onClick={onDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
