"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Check, ChevronsUpDown, Search, X, UserRound } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { ClassInfo } from "@/types";

// ==========================================
// Helper Components
// ==========================================

function initialsOf(name: string) {
  return (name || "")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function useIsSmallScreen() {
  const [isSmall, setIsSmall] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsSmall(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isSmall;
}

function TeacherPicker({
  value,
  onChange,
  teachers,
  open,
  onOpenChange,
}: {
  value?: string;
  onChange: (id: string) => void;
  teachers: any[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isSmall = useIsSmallScreen();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selected = teachers.find((t) => t.id === value);
  const q = query.trim().toLowerCase();
  const rank = (name: string) => {
    const n = (name || "").toLowerCase();
    if (n === q) return 0;
    if (n.startsWith(q)) return 1;
    return 2;
  };
  const shown = useMemo(
    () =>
      q
        ? teachers
            .filter((t) => (t.name || "").toLowerCase().includes(q))
            .sort((a, b) => rank(a.name) - rank(b.name))
        : teachers,
    [query, teachers],
  );

  useEffect(() => {
    if (!open) return;
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open, shown.length]);

  const pick = (id: string) => {
    onChange(id);
    onOpenChange(false);
  };

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setQuery("");
      setActive(Math.max(0, teachers.findIndex((t) => t.id === value)));
    }
    onOpenChange(next);
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (shown.length) setActive((a) => (a + 1) % shown.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (shown.length) setActive((a) => (a - 1 + shown.length) % shown.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (shown[active]) pick(shown[active].id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onOpenChange(false);
    }
  };

  const Highlight = ({ text }: { text: string }) => {
    const i = q ? (text || "").toLowerCase().indexOf(q) : -1;
    if (i < 0) return <>{text}</>;
    return (
      <>
        {text.slice(0, i)}
        <mark className="bg-transparent text-brand dark:text-blue-400">{text.slice(i, i + q.length)}</mark>
        {text.slice(i + q.length)}
      </>
    );
  };

  const avatar = (name: string, isSelected: boolean, size = "size-9 text-xs") => (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full font-bold ${size} ${
        isSelected
          ? "bg-brand/15 text-brand dark:bg-brand/25 dark:text-blue-300"
          : "bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
      }`}
    >
      {initialsOf(name)}
    </span>
  );

  const triggerButton = (
    <button
      type="button"
      role="combobox"
      aria-expanded={open}
      aria-controls="teacher-list"
      onClick={isSmall ? () => handleOpenChange(true) : undefined}
      className={`flex h-10 w-full items-center gap-2.5 rounded-full border bg-muted pl-1.5 pr-3.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:border-brand dark:focus-visible:border-brand cursor-pointer ${
        open ? "border-brand dark:border-brand" : "border-border"
      }`}
    >
      {selected ? (
        avatar(selected.name, true, "size-7 text-[11px]")
      ) : (
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-zinc-700 text-muted-foreground text-xs">
          –
        </span>
      )}
      <span className={`flex-1 truncate ${selected ? "" : "text-muted-foreground"}`}>
        {selected ? selected.name : "Unassigned / None"}
      </span>
      <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
    </button>
  );

  const pickerBody = (
    <>
      <div className="flex shrink-0 items-center gap-2 border-b border-border px-3 py-2.5">
        <Search className="size-4 shrink-0 text-brand dark:text-blue-400" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded
          aria-controls="teacher-list"
          aria-label="Search teachers"
          placeholder="Search teachers…"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              setActive(0);
              inputRef.current?.focus();
            }}
            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-border/60 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="size-3" />
          </button>
        )}
      </div>
      <div className="flex shrink-0 items-center justify-between px-3.5 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        <span>{q ? "Best matches" : "All teachers"}</span>
        <span>{q ? `${shown.length} of ${teachers.length}` : teachers.length}</span>
      </div>
      <ul
        id="teacher-list"
        ref={listRef}
        role="listbox"
        aria-label="Teachers"
        className={`flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-2 pb-1.5 ${
          isSmall ? "max-h-[48dvh]" : "max-h-[192px]"
        }`}
      >
        {shown.length === 0 ? (
          <li className="px-3 py-4 text-center text-xs text-muted-foreground">
            No teachers match “{query.trim()}”
          </li>
        ) : (
          shown.map((t, i) => (
            <li
              key={t.id}
              role="option"
              aria-selected={t.id === value}
              onMouseMove={() => !isSmall && i !== active && setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(t.id)}
              className={`flex h-11 sm:h-10 flex-none cursor-pointer items-center gap-2.5 rounded-xl px-2.5 ${
                i === active && !isSmall ? "bg-brand/10" : ""
              } ${t.id === value && isSmall ? "bg-brand/10" : ""}`}
            >
              {avatar(t.name, t.id === value, "size-7 text-[10px]")}
              <span className="flex-1 truncate text-sm font-medium text-foreground">
                <Highlight text={t.name} />
              </span>
              {t.id === value ? (
                <Check className="size-4 shrink-0 text-brand dark:text-blue-400" />
              ) : (
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    (t.classes || []).length > 0
                      ? "bg-slate-100 dark:bg-zinc-800 text-muted-foreground"
                      : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                  }`}
                >
                  {(t.classes || []).length > 0 ? "Has class" : "Free"}
                </span>
              )}
            </li>
          ))
        )}
      </ul>
      <div className="shrink-0 border-t border-border bg-muted/40 p-1.5">
        <button
          type="button"
          role="option"
          aria-selected={!value}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => pick("")}
          className={`flex h-10 sm:h-9 w-full items-center gap-2.5 rounded-xl px-2.5 text-left hover:bg-accent/50 cursor-pointer ${
            !value ? "bg-accent" : ""
          }`}
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-dashed border-muted-foreground/50 text-muted-foreground">
            <UserRound className="size-3" />
          </span>
          <span className="flex-1 text-xs font-medium text-muted-foreground">Unassigned / None</span>
          {!value && <Check className="size-4 shrink-0 text-brand dark:text-blue-400" />}
        </button>
      </div>
      <div className="hidden shrink-0 gap-4 border-t border-border px-3.5 py-1.5 text-[11px] text-muted-foreground sm:flex">
        <span>↑↓ navigate</span>
        <span>Enter select</span>
        <span>Esc close</span>
      </div>
    </>
  );

  if (isSmall) {
    return (
      <>
        {triggerButton}
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogContent
            showCloseButton={false}
            onOpenAutoFocus={(e) => e.preventDefault()}
            className="top-[max(1rem,env(safe-area-inset-top))] translate-y-0 z-[70] flex w-[calc(100%-1.5rem)] max-w-md max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden rounded-3xl border border-border bg-popover p-0 shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
              <DialogTitle className="text-sm font-bold tracking-tight text-foreground">
                Select Class Teacher
              </DialogTitle>
              <button
                type="button"
                aria-label="Close"
                onClick={() => onOpenChange(false)}
                className="flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            {pickerBody}
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <Popover modal={true} open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="start"
        sideOffset={6}
        collisionPadding={12}
        avoidCollisions
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          inputRef.current?.focus();
        }}
        className="z-[60] flex max-h-[min(320px,var(--radix-popover-content-available-height))] w-[var(--radix-popover-trigger-width)] flex-col overflow-hidden rounded-2xl border border-border bg-popover p-0 shadow-xl"
      >
        {pickerBody}
      </PopoverContent>
    </Popover>
  );
}

interface ClassFormProps {
  value: {
    name: string;
    section: string;
    grade: string;
    capacity: string;
    classTeacherId?: string;
    id?: string;
  };
  onChange: (v: any) => void;
  enableGradeSelection?: boolean;
  teachers?: any[];
}

function getMappedGradeFromName(name: string): string {
  if (!name) return "";
  const normalized = name.trim().toLowerCase();
  if (normalized === "pre-nursery" || normalized === "prenursery" || normalized === "pre nursery") return "Pre-Nursery";
  if (normalized === "nursery") return "Nursery";
  if (normalized === "lkg") return "LKG";
  if (normalized === "ukg") return "UKG";
  const numMatch = name.match(/\d+/);
  return numMatch ? numMatch[0] : "";
}

function ClassForm({ value, onChange, enableGradeSelection = false, teachers = [] }: ClassFormProps) {
  const [teacherOpen, setTeacherOpen] = useState(false);
  // Opening any Radix select must collapse the teacher panel, whose absolute
  // list would otherwise sit under the select popup.
  const closeTeacherOnOpen = (o: boolean) => { if (o) setTeacherOpen(false); };
  return (
    <div className="grid gap-4 py-1">
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="grid gap-2">
          <Label className="text-sm font-semibold text-foreground">Class Name</Label>
          <Select
            value={value.name}
            onOpenChange={closeTeacherOnOpen}
            onValueChange={(v) => {
              const mappedGrade = getMappedGradeFromName(v);
              onChange({
                ...value,
                name: v,
                grade: !enableGradeSelection ? mappedGrade : value.grade,
              });
            }}
          >
            <SelectTrigger className="h-10 w-full rounded-full border-border bg-muted px-4 text-sm font-medium focus-visible:ring-0 focus-visible:border-brand dark:focus-visible:border-brand">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {[
                "Pre-Nursery", "Nursery", "LKG", "UKG",
                "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6",
                "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12",
              ].map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label className="text-sm font-semibold text-foreground">Section</Label>
          <Select
            value={value.section}
            onOpenChange={closeTeacherOnOpen}
            onValueChange={(v) => onChange({ ...value, section: v })}
          >
            <SelectTrigger className="h-10 w-full rounded-full border-border bg-muted px-4 text-sm font-medium focus-visible:ring-0 focus-visible:border-brand dark:focus-visible:border-brand">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {["A", "B", "C", "D"].map((sec) => (
                <SelectItem key={sec} value={sec}>
                  Section {sec}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {enableGradeSelection && (
        <div className="grid gap-2">
          <Label className="text-sm font-semibold text-foreground">Class Level</Label>
          <Select
            value={value.grade}
            onOpenChange={closeTeacherOnOpen}
            onValueChange={(v) => onChange({ ...value, grade: v })}
          >
            <SelectTrigger className="h-10 w-full rounded-full border-border bg-muted px-4 text-sm font-medium focus-visible:ring-0 focus-visible:border-brand dark:focus-visible:border-brand">
              <SelectValue placeholder="Select class level" />
            </SelectTrigger>
            <SelectContent>
              {["Pre-Nursery", "Nursery", "LKG", "UKG"].map((grade) => (
                <SelectItem key={grade} value={grade}>
                  {grade}
                </SelectItem>
              ))}
              {Array.from({ length: 12 }, (_, i) => (
                <SelectItem key={i + 1} value={String(i + 1)}>
                  Class {i + 1}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="grid gap-2">
        <Label className="text-sm font-semibold text-foreground">Class Teacher</Label>
        <TeacherPicker
          value={value.classTeacherId}
          onChange={(id) => onChange({ ...value, classTeacherId: id })}
          teachers={teachers}
          open={teacherOpen}
          onOpenChange={setTeacherOpen}
        />
      </div>
      <div className="grid gap-2">
        <Label className="text-sm font-semibold text-foreground">Capacity</Label>
        <Input
          type="number"
          value={value.capacity}
          onChange={(e) => onChange({ ...value, capacity: e.target.value })}
          placeholder="40"
          className="h-10 rounded-full border-border bg-muted px-4 text-sm font-medium focus-visible:ring-0 focus-visible:border-brand dark:focus-visible:border-brand"
        />
      </div>
    </div>
  );
}

// ==========================================
// Main Dialogs Component
// ==========================================

interface ClassDialogsProps {
  addOpen: boolean;
  setAddOpen: (open: boolean) => void;
  addFormData: any;
  setAddFormData: (data: any) => void;
  adding: boolean;
  onAdd: () => void;

  editOpen: boolean;
  setEditOpen: (open: boolean) => void;
  editData: any;
  setEditData: (data: any) => void;
  editing: boolean;
  onEdit: () => void;

  deleteOpen: boolean;
  setDeleteOpen: (open: boolean) => void;
  deleteTarget: ClassInfo | null;
  deleting: boolean;
  onDelete: () => void;

  enableGradeSelection?: boolean;
  teachers?: any[];
}

export function ClassDialogs({
  addOpen, setAddOpen, addFormData, setAddFormData, adding, onAdd,
  editOpen, setEditOpen, editData, setEditData, editing, onEdit,
  deleteOpen, setDeleteOpen, deleteTarget, deleting, onDelete,
  enableGradeSelection = false,
  teachers = [],
}: ClassDialogsProps) {
  return (
    <>
      {/* Add Class Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-[520px] max-h-[90dvh] overflow-y-auto rounded-3xl bg-card p-5 sm:p-7 gap-5">
          <DialogHeader className="text-left">
            <DialogTitle className="text-lg font-bold tracking-tight">Add New Class</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">Create a new class section</DialogDescription>
          </DialogHeader>
          <ClassForm value={addFormData} onChange={setAddFormData} enableGradeSelection={enableGradeSelection} teachers={teachers} />
          <DialogFooter className="flex-row justify-end gap-2 pt-1">
            <Button variant="outline" onClick={() => setAddOpen(false)} className="h-10 rounded-full px-5 font-semibold text-xs sm:text-sm cursor-pointer">
              Cancel
            </Button>
            <Button
              className="h-10 rounded-full px-5 bg-brand hover:bg-brand/90 text-brand-foreground font-semibold text-xs sm:text-sm cursor-pointer"
              onClick={onAdd}
              disabled={adding || !addFormData.name || !addFormData.section || (!enableGradeSelection ? !getMappedGradeFromName(addFormData.name) : !addFormData.grade)}
            >
              {adding && <Loader2 className="size-4 animate-spin" />}
              {adding ? "Adding..." : "Add Class"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Class Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[520px] max-h-[90dvh] overflow-y-auto rounded-3xl bg-card p-5 sm:p-7 gap-5">
          <DialogHeader className="text-left">
            <DialogTitle className="text-lg font-bold tracking-tight">Edit Class</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">Update class details</DialogDescription>
          </DialogHeader>
          <ClassForm value={editData} onChange={setEditData} enableGradeSelection={enableGradeSelection} teachers={teachers} />
          <DialogFooter className="flex-row justify-end gap-2 pt-1">
            <Button variant="outline" onClick={() => setEditOpen(false)} className="h-10 rounded-full px-5 font-semibold text-xs sm:text-sm cursor-pointer">
              Cancel
            </Button>
            <Button
              className="h-10 rounded-full px-5 bg-brand hover:bg-brand/90 text-brand-foreground font-semibold text-xs sm:text-sm cursor-pointer"
              onClick={onEdit}
              disabled={editing || !editData.name || !editData.section || (!enableGradeSelection ? !getMappedGradeFromName(editData.name) : !editData.grade)}
            >
              {editing && <Loader2 className="size-4 animate-spin" />}
              {editing ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Class</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>
                {deleteTarget?.name} - Section {deleteTarget?.section}
              </strong>
              ? This action cannot be undone and will remove all associated data
              including students, subjects, and attendance records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting} className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onDelete}
              disabled={deleting}
              className="rounded-full bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting && <Loader2 className="size-4 animate-spin" />}
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
