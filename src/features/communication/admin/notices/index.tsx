"use client";

import { useUrlSearch } from "@/hooks/use-url-search";
import { apiFetch } from "@/lib/api";
import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Megaphone, Eye, Plus, RotateCcw } from "lucide-react";
import type { NoticeInfo } from "@/types";
import { toast } from "sonner";
import { useModulePermissions } from "@/features/identity/hooks/use-permissions";
import { useQueryClient } from "@tanstack/react-query";
import { useAppStore } from "@/store/use-app-store";
import { useNotices } from "@/lib/graphql/hooks";

// Sub-components
import { NoticesHeader } from "./NoticesHeader";
import { NoticeCard } from "./NoticeCard";
import { NoticeDialogs } from "./NoticeDialogs";

const formatNoticeDate = (dateStr: string) => {
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch (e) {
    return dateStr;
  }
};

interface NoticeFormData {
  title: string;
  content: string;
  priority: string;
  targetRole: string;
}

const emptyForm: NoticeFormData = {
  title: "",
  content: "",
  priority: "normal",
  targetRole: "all",
};

export function AdminNotices() {
  const { canCreate, canEdit, canDelete } = useModulePermissions("notices");
  const queryClient = useQueryClient();
  const { currentTenantId } = useAppStore();
  const { data: noticesData, isLoading: noticesLoading } = useNotices(currentTenantId || undefined);
  const notices = noticesData?.notices || [];
  const loading = noticesLoading && notices.length === 0;

  const [search, setSearch] = useUrlSearch();
  const [priorityFilter, setPriorityFilter] = useState("all");

  const refetchNotices = () => queryClient.invalidateQueries({ queryKey: ["notices"] });

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState<NoticeFormData>({ ...emptyForm });
  const [submitting, setSubmitting] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<NoticeInfo | null>(null);
  const [editForm, setEditForm] = useState<NoticeFormData>({ ...emptyForm });
  const [editing, setEditing] = useState(false);

  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    return notices.filter((n) => {
      const matchSearch = n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase());
      const matchPriority = priorityFilter === "all" || n.priority === priorityFilter;
      return matchSearch && matchPriority;
    });
  }, [notices, search, priorityFilter]);

  const handleCreate = async () => {
    if (!form.title || !form.content) { toast.error("Title and content are required"); return; }
    setSubmitting(true);
    try {
      const res = await apiFetch("/api/notices", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (res.ok) { toast.success("Notice created successfully!"); setCreateOpen(false); setForm({ ...emptyForm }); refetchNotices(); }
      else toast.error("Failed to create notice");
    } catch { toast.error("Error creating notice"); }
    finally { setSubmitting(false); }
  };

  const handleEdit = (notice: NoticeInfo) => {
    setEditingNotice(notice);
    setEditForm({ title: notice.title, content: notice.content, priority: notice.priority, targetRole: notice.targetRole });
    setEditOpen(true);
  };

  const handleEditSave = async () => {
    if (!editingNotice || !editForm.title || !editForm.content) { toast.error("Title and content are required"); return; }
    setEditing(true);
    try {
      const res = await apiFetch("/api/notices", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editingNotice.id, ...editForm }) });
      if (res.ok) { toast.success("Notice updated successfully!"); setEditOpen(false); refetchNotices(); }
      else toast.error("Failed to update notice");
    } catch { toast.error("Error updating notice"); }
    finally { setEditing(false); }
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/notices?id=${id}`, { method: "DELETE" });
      if (res.ok) { toast.success("Notice deleted successfully!"); refetchNotices(); }
      else toast.error("Failed to delete notice");
    } catch { toast.error("Error deleting notice"); }
    finally { setDeleting(false); }
  };

  return (
    <div className="space-y-6">
      {/* Read-only banner */}
      {!canCreate && !canEdit && !canDelete && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/30 px-3 py-2">
          <Eye className="size-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">
            Read-only mode, you have view permission only for this module.
          </span>
        </div>
      )}

      <NoticesHeader 
        search={search}
        onSearchChange={setSearch}
        priorityFilter={priorityFilter}
        onPriorityFilterChange={setPriorityFilter}
        canCreate={canCreate}
        onAddClick={() => { setForm({ ...emptyForm }); setCreateOpen(true); }}
        totalCount={notices.length}
      />

      {/* Notice Cards */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {[...Array(4)].map((_, i) => (
            <Card key={`notice-skel-${i}`} className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800">
              <CardContent className="p-5 space-y-2.5">
                <Skeleton className="h-5 w-32 rounded-full" />
                <Skeleton className="h-5 w-3/4 rounded-lg" />
                <Skeleton className="h-4 w-full rounded-lg" />
                <Skeleton className="h-4 w-2/3 rounded-lg" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="py-0 gap-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs">
          <CardContent className="flex flex-col items-center justify-center px-6 py-16 sm:py-20 text-center">
            <div className="size-14 rounded-full bg-brand/10 dark:bg-brand/20 text-brand dark:text-blue-300 ring-8 ring-brand/5 dark:ring-brand/10 flex items-center justify-center mb-5">
              <Megaphone className="size-6" />
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-foreground tracking-tight">
              {search.trim() || priorityFilter !== "all"
                ? "No matching notices"
                : "No notices yet"}
            </h3>
            <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {search.trim() || priorityFilter !== "all"
                ? "Try adjusting your search or priority filter to see other announcements."
                : "Share school announcements, events, and important updates with students, teachers, and parents."}
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {search.trim() || priorityFilter !== "all" ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setPriorityFilter("all");
                  }}
                  className="h-9 rounded-full px-4 text-xs font-semibold gap-1.5 border-slate-200/90 dark:border-zinc-700 cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  Clear filters
                </Button>
              ) : (
                canCreate && (
                  <Button
                    type="button"
                    onClick={() => {
                      setForm({ ...emptyForm });
                      setCreateOpen(true);
                    }}
                    className="h-9 rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-4 text-xs font-semibold gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Plus className="size-3.5" />
                    Create Notice
                  </Button>
                )
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {filtered.map((notice) => (
            <NoticeCard 
              key={notice.id}
              notice={notice}
              canEdit={canEdit}
              canDelete={canDelete}
              onEdit={handleEdit}
              onDelete={handleDelete}
              formatNoticeDate={formatNoticeDate}
              deleting={deleting}
            />
          ))}
        </div>
      )}

      <NoticeDialogs 
        createOpen={createOpen}
        setCreateOpen={setCreateOpen}
        form={form}
        setForm={setForm}
        onCreate={handleCreate}
        creating={submitting}
        editOpen={editOpen}
        setEditOpen={setEditOpen}
        editForm={editForm}
        setEditForm={setEditForm}
        onEdit={handleEditSave}
        updating={editing}
      />
    </div>
  );
}
