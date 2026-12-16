"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  X,
  GraduationCap,
  Link2,
  Loader2,
  Search,
  Mail,
  Phone,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ParentInfo, StudentInfo, getInitials } from "./types";

interface LinkChildDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedParent: ParentInfo | null;
  selectedClass: string;
  setSelectedClass: (cls: string) => void;
  classes: { id: string; name: string; section: string }[];
  filteredStudents: StudentInfo[];
  linking: boolean;
  loading?: boolean;
  onLinkChild: (studentId: string) => void;
  onUnlinkChild: (parentId: string, studentId: string) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  hasNextPage?: boolean;
  fetchNextPage?: () => void;
  isFetchingNextPage?: boolean;
  unlinkedOnly?: boolean;
  onUnlinkedOnlyChange?: (val: boolean) => void;
}

const STUDENT_AVATAR_COLORS = [
  "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/60",
  "bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60",
  "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60",
  "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60",
  "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60",
  "bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800/60",
  "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60",
];

const getStudentColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return STUDENT_AVATAR_COLORS[Math.abs(hash) % STUDENT_AVATAR_COLORS.length];
};

export function LinkChildDialog({
  open,
  onOpenChange,
  selectedParent,
  selectedClass,
  setSelectedClass,
  classes,
  filteredStudents,
  linking,
  loading = false,
  onLinkChild,
  onUnlinkChild,
  searchQuery,
  onSearchQueryChange: setSearchQuery,
  hasNextPage = false,
  fetchNextPage,
  isFetchingNextPage = false,
  unlinkedOnly = true,
  onUnlinkedOnlyChange: setUnlinkedOnly,
}: LinkChildDialogProps) {
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [linkingStudentId, setLinkingStudentId] = useState<string | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);

  // Infinite scroll trigger using IntersectionObserver
  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage || !fetchNextPage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );
    const target = triggerRef.current;
    if (target) observer.observe(target);
    return () => {
      if (target) observer.unobserve(target);
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Reset selection and search on modal toggle
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== (open)) {
    setWasOpen(open);
    if (!open) {
      setSearchQuery("");
      setSelectedStudentIds([]);
      setLinkingStudentId(null);
    }
  }

  const [wasLinking, setWasLinking] = useState(linking);
  if (wasLinking !== (linking)) {
    setWasLinking(linking);
    if (!linking) {
      setLinkingStudentId(null);
    }
  }

  const searchedStudents = useMemo(() => {
    let list = filteredStudents;
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.rollNumber && s.rollNumber.toLowerCase().includes(q)) ||
        (s.className && s.className.toLowerCase().includes(q))
    );
  }, [filteredStudents, searchQuery]);

  const sortedClasses = useMemo(() => {
    return classes.toSorted((a, b) => {
      const nameCompare = a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" });
      if (nameCompare !== 0) return nameCompare;
      return a.section.localeCompare(b.section, undefined, { sensitivity: "base" });
    });
  }, [classes]);

  const toggleStudentSelection = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLinkSelected = async () => {
    if (selectedStudentIds.length === 0) return;
    for (const id of selectedStudentIds) {
      await onLinkChild(id);
    }
    setSelectedStudentIds([]);
  };

  if (!open) return null;

  return (
    <div className="space-y-5 pb-10 animate-in fade-in duration-200">
      {/* Top 3-column Capsule Header */}
      <div className="flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-3">
        <div className="justify-self-start">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="inline-flex items-center gap-1.5 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <ChevronLeft className="size-3.5 stroke-[2.25] text-slate-500 dark:text-zinc-400" />
            <span>Back to Parents</span>
          </button>
        </div>

        <div className="hidden sm:inline-flex items-center gap-2 h-9 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-800 dark:text-zinc-100 shadow-2xs">
          <Link2 className="size-3.5 text-[#0D9488] dark:text-teal-400" />
          <span>Link Child</span>
          {selectedParent?.name && (
            <span className="rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 px-2 py-0.5 text-[11px] font-semibold max-w-[160px] truncate">
              {selectedParent.name}
            </span>
          )}
        </div>

        <div />
      </div>

      {/* Parent Summary + Currently Linked Children */}
      {selectedParent && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="size-12 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 border border-[#0D9488]/20 font-bold text-base flex items-center justify-center shrink-0">
                {getInitials(selectedParent.name)}
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-foreground truncate">
                    {selectedParent.name}
                  </h3>
                  {selectedParent.occupation && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/50 dark:text-teal-300 border border-[#0D9488]/20">
                      {selectedParent.occupation}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  {selectedParent.email && (
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Mail className="size-3.5 text-slate-400 shrink-0" />
                      {selectedParent.email}
                    </span>
                  )}
                  {selectedParent.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="size-3.5 text-slate-400 shrink-0" />
                      {selectedParent.phone.startsWith("+") ? selectedParent.phone : `+91 ${selectedParent.phone}`}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="self-start sm:self-center shrink-0">
              <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                <Link2 className="size-3 text-[#0D9488] dark:text-teal-400" />
                {selectedParent.children?.length || 0} linked
              </span>
            </div>
          </div>

          {selectedParent.children && selectedParent.children.length > 0 && (
            <div className="pt-3.5 border-t border-slate-100 dark:border-zinc-800 space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Currently Linked Children
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedParent.children.map((child) => (
                  <div
                    key={child.id}
                    className="inline-flex items-center gap-2.5 rounded-full border border-slate-200/80 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 pl-1.5 pr-1.5 py-1 hover:border-[#0D9488]/40 transition-colors max-w-full"
                  >
                    <div className="size-7 rounded-full bg-[#E6F4F1] dark:bg-teal-900/50 text-[#0D9488] dark:text-teal-300 font-bold text-[11px] flex items-center justify-center shrink-0">
                      {getInitials(child.name)}
                    </div>
                    <div className="min-w-0 pr-1">
                      <p className="text-xs font-semibold text-foreground truncate leading-tight">
                        {child.name}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate leading-tight">
                        {child.className || "Class"} • Roll {child.rollNumber || "–"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUnlinkChild(selectedParent.id, child.id)}
                      className="size-6 rounded-full border border-slate-200/80 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-red-50 hover:border-red-200 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 text-slate-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      title="Unlink child"
                      disabled={linking}
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Find Student Section Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-teal-950/60 dark:text-teal-300">
              <GraduationCap className="size-4" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground">
                Find Student
              </h4>
              <p className="text-xs text-muted-foreground">
                Search and select a student to link with this parent.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger className="h-9 flex-1 sm:flex-initial sm:w-[160px] text-xs font-medium rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3.5 shadow-2xs">
                <SelectValue placeholder="All Classes" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl p-1">
                <SelectItem value="all" className="rounded-xl text-xs">All Classes</SelectItem>
                {sortedClasses.map((c) => (
                  <SelectItem key={c.id} value={c.id} className="rounded-xl text-xs">
                    {c.name} - {c.section}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {setUnlinkedOnly && (
              <div className="flex items-center gap-2 h-9 px-3.5 rounded-full border border-slate-200/90 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-800 select-none shrink-0 shadow-2xs">
                <Switch
                  id="unlinked-only-toggle"
                  checked={unlinkedOnly}
                  onCheckedChange={setUnlinkedOnly}
                  className="data-[state=checked]:bg-[#0D9488]"
                />
                <Label
                  htmlFor="unlinked-only-toggle"
                  className="text-xs text-foreground font-semibold cursor-pointer whitespace-nowrap"
                >
                  Unlinked Only
                </Label>
              </div>
            )}
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
          <Input
            placeholder="Search by name, roll number or class..."
            className="h-9 rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 pl-9.5 pr-9 text-xs shadow-2xs focus-visible:ring-[#0d9488] focus-visible:border-[#0d9488]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 size-5 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <X className="size-3.5" strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Students List */}
        <div>
          {loading ? (
            <div className="text-center py-12">
              <Loader2 className="size-7 animate-spin mx-auto text-[#0D9488] mb-2" />
              <p className="text-xs text-muted-foreground">Searching students...</p>
            </div>
          ) : searchedStudents.length === 0 ? (
            <div className="text-center py-12 bg-slate-50/60 dark:bg-zinc-800/30 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-700">
              <p className="text-slate-600 dark:text-zinc-300 text-xs font-semibold">
                No students found
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Try changing the class filter or searching with a different keyword.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {searchedStudents.map((student, idx) => {
                const isChecked = selectedStudentIds.includes(student.id);
                const colorClasses = getStudentColor(student.name);

                return (
                  <div
                    key={student.id ? `${student.id}-${idx}` : idx}
                    onClick={() => toggleStudentSelection(student.id)}
                    className={`flex items-center justify-between p-3 sm:p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                      isChecked
                        ? "bg-[#E6F4F1]/60 dark:bg-teal-950/30 border-[#0D9488]/40 dark:border-teal-800 shadow-2xs"
                        : "bg-white dark:bg-zinc-900 border-slate-200/80 dark:border-zinc-800 hover:bg-slate-50/80 dark:hover:bg-zinc-800/40"
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                      <div
                        className={`size-5 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                          isChecked
                            ? "bg-[#0D9488] border-[#0D9488] text-white"
                            : "border-slate-300 dark:border-zinc-600 bg-white dark:bg-zinc-900"
                        }`}
                      >
                        {isChecked && <Check className="size-3 stroke-[3]" />}
                      </div>

                      <div
                        className={`size-9 sm:size-10 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs ${colorClasses}`}
                      >
                        {getInitials(student.name)}
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                          {student.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground font-medium truncate">
                          {student.className || "Class"} • Roll {student.rollNumber || "–"}
                          {student.parentName && ` • Parent: ${student.parentName}`}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center">
                      <div className="sm:hidden text-muted-foreground pl-2">
                        <ChevronRight className="size-4" />
                      </div>

                      <div className="hidden sm:block">
                        {student.parentId ? (
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 px-3 py-1.5 rounded-full">
                            Linked
                          </span>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLinkingStudentId(student.id);
                              onLinkChild(student.id);
                            }}
                            disabled={linking}
                            className="h-8 text-xs bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold rounded-full px-3.5 gap-1.5 shadow-2xs cursor-pointer"
                          >
                            {linking && linkingStudentId === student.id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Link2 className="size-3.5" />
                            )}
                            Link
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {hasNextPage && (
                <div ref={triggerRef} className="py-4 flex justify-center items-center gap-2">
                  <Loader2 className="size-4 animate-spin text-[#0D9488]" />
                  <span className="text-xs text-muted-foreground">Loading more students...</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Floating Sticky Bottom Capsule Action Bar */}
      {selectedStudentIds.length > 0 && (
        <div className="sticky bottom-3 z-20 flex justify-center pt-1">
          <div className="inline-flex items-center gap-2.5 sm:gap-3 rounded-full border border-slate-200/90 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md px-3 sm:px-4 py-2 shadow-lg">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4F1] dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300 px-3 py-1 text-xs font-semibold">
              {selectedStudentIds.length} selected
            </span>
            <button
              type="button"
              onClick={() => setSelectedStudentIds([])}
              disabled={linking}
              className="h-8 rounded-full px-3 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Clear
            </button>
            <Button
              type="button"
              onClick={handleLinkSelected}
              disabled={linking}
              className="h-9 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-xs px-5 gap-1.5 shadow-2xs cursor-pointer"
            >
              {linking ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Linking...
                </>
              ) : (
                <>
                  <Link2 className="size-3.5" />
                  Link Selected ({selectedStudentIds.length})
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
