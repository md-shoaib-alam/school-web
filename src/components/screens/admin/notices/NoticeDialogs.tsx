"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Megaphone } from "lucide-react";

interface NoticeDialogsProps {
  createOpen: boolean;
  setCreateOpen: (open: boolean) => void;
  form: any;
  setForm: (v: any) => void;
  onCreate: () => void;
  creating: boolean;

  editOpen: boolean;
  setEditOpen: (open: boolean) => void;
  editForm: any;
  setEditForm: (v: any) => void;
  onEdit: () => void;
  updating: boolean;
}

function NoticeFormFields({ value, onChange }: any) {
  return (
    <div className="grid gap-4 py-1">
      <div className="grid gap-1.5">
        <Label htmlFor={`${value.id ? 'edit' : 'create'}-title`} className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Title
        </Label>
        <Input
          id={`${value.id ? 'edit' : 'create'}-title`}
          value={value.title}
          onChange={(e) => onChange({ ...value, title: e.target.value })}
          placeholder="Notice title"
          className="h-9.5 rounded-full px-4 text-sm"
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={`${value.id ? 'edit' : 'create'}-content`} className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Content
        </Label>
        <Textarea
          id={`${value.id ? 'edit' : 'create'}-content`}
          value={value.content}
          onChange={(e) => onChange({ ...value, content: e.target.value })}
          placeholder="Write your notice here..."
          rows={4}
          className="rounded-2xl text-sm resize-none"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Priority</Label>
          <Select
            value={value.priority}
            onValueChange={(v) => onChange({ ...value, priority: v })}
          >
            <SelectTrigger className="h-9.5 rounded-full px-3.5 text-xs font-medium">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1">
              <SelectItem value="normal" className="rounded-xl text-xs">Normal</SelectItem>
              <SelectItem value="important" className="rounded-xl text-xs">Important</SelectItem>
              <SelectItem value="urgent" className="rounded-xl text-xs">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Audience</Label>
          <Select
            value={value.targetRole}
            onValueChange={(v) => onChange({ ...value, targetRole: v })}
          >
            <SelectTrigger className="h-9.5 rounded-full px-3.5 text-xs font-medium">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1">
              <SelectItem value="all" className="rounded-xl text-xs">Everyone</SelectItem>
              <SelectItem value="admin" className="rounded-xl text-xs">Admins</SelectItem>
              <SelectItem value="teacher" className="rounded-xl text-xs">Teachers</SelectItem>
              <SelectItem value="student" className="rounded-xl text-xs">Students</SelectItem>
              <SelectItem value="parent" className="rounded-xl text-xs">Parents</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

export function NoticeDialogs({
  createOpen, setCreateOpen, form, setForm, onCreate, creating,
  editOpen, setEditOpen, editForm, setEditForm, onEdit, updating,
}: NoticeDialogsProps) {
  return (
    <>
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-lg rounded-3xl p-5 sm:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-base font-bold">
              <span className="grid size-8 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
                <Megaphone className="size-4" />
              </span>
              Create Notice
            </DialogTitle>
            <DialogDescription className="sr-only">Write a new notice for the school community</DialogDescription>
          </DialogHeader>
          <NoticeFormFields value={form} onChange={setForm} />
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" className="rounded-full h-9 px-4 text-xs" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="rounded-full h-9 px-5 text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white cursor-pointer" onClick={onCreate} disabled={creating || !form.title || !form.content}>
              {creating && <Loader2 className="size-3.5 mr-1.5 animate-spin" />}
              {creating ? "Creating..." : "Create Notice"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-lg rounded-3xl p-5 sm:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-base font-bold">
              <span className="grid size-8 place-items-center rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF]">
                <Megaphone className="size-4" />
              </span>
              Edit Notice
            </DialogTitle>
            <DialogDescription className="sr-only">Update the notice content and settings</DialogDescription>
          </DialogHeader>
          <NoticeFormFields value={editForm} onChange={setEditForm} />
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" className="rounded-full h-9 px-4 text-xs" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button className="rounded-full h-9 px-5 text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white cursor-pointer" onClick={onEdit} disabled={updating || !editForm.title || !editForm.content}>
              {updating && <Loader2 className="size-3.5 mr-1.5 animate-spin" />}
              {updating ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
