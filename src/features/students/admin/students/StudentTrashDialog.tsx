"use client";

import { scheduleLoad } from "@/lib/schedule-load";
import { useEffect, useState } from "react";
import { Trash2, RotateCcw, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export type TrashResource = "student" | "teacher" | "staff" | "parent";

interface TrashItem {
  logId: string;
  name: string;
  subtitle?: string;
  rollNumber?: string;
  admissionNo?: string;
  className?: string;
  deletedAt: string;
  permanentDeleteAt?: string;
  status: string;
}

const RESOURCE_META: Record<TrashResource, { title: string; singular: string; plural: string }> = {
  student: { title: "Student Trash", singular: "student", plural: "students" },
  teacher: { title: "Teacher Trash", singular: "teacher", plural: "teachers" },
  staff: { title: "Staff Trash", singular: "staff member", plural: "staff" },
  parent: { title: "Parent Trash", singular: "parent", plural: "parents" },
};

interface EntityTrashDialogProps {
  resource?: TrashResource;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRestored?: () => void;
}

function formatTrashSubtitle(item: TrashItem): string | null {
  const rawParts = item.subtitle
    ? item.subtitle.split("·").map((s) => s.trim())
    : [
        item.rollNumber ? `Roll ${item.rollNumber}` : "",
        item.className || "",
        item.admissionNo ? `Adm ${item.admissionNo}` : "",
      ];

  const clean = rawParts.filter(
    (part) =>
      part &&
      !/\bN\/A\b/i.test(part) &&
      !/^General$/i.test(part)
  );
  return clean.length > 0 ? clean.join(" · ") : null;
}

export function EntityTrashDialog({
  resource = "student",
  open,
  onOpenChange,
  onRestored,
}: EntityTrashDialogProps) {
  const [items, setItems] = useState<TrashItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const meta = RESOURCE_META[resource];

  const loadTrash = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/ai-chat/trash?resource=${encodeURIComponent(resource)}`);
      if (!res.ok) {
        setItems([]);
        return;
      }
      const data = await res.json();
      setItems(Array.isArray(data?.items) ? data.items : []);
    } catch {
      toast.error(`Failed to load trash ${meta.plural}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      return scheduleLoad(loadTrash);
    }
  }, [open, resource]);

  const handleRestore = async (item: TrashItem) => {
    setRestoringId(item.logId);
    try {
      const res = await apiFetch(`/api/ai-chat/trash/${encodeURIComponent(item.logId)}/restore`, {
        method: "POST",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || `Failed to restore ${meta.singular}`);
      }
      toast.success(`Restored ${item.name}`);
      setItems((prev) => prev.filter((x) => x.logId !== item.logId));
      onRestored?.();
    } catch (err: any) {
      toast.error(err?.message || `Failed to restore ${meta.singular}`);
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl rounded-3xl p-5 sm:p-6 max-h-[85vh] flex flex-col gap-4">
        <DialogHeader className="text-left space-y-1">
          <DialogTitle className="flex items-center gap-2.5 text-base font-bold">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <Trash2 className="size-4" />
            </span>
            {meta.title}
          </DialogTitle>
          <DialogDescription className="text-xs pl-10.5">
            Restorable for 30 days.
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto max-h-[55vh] rounded-2xl border border-slate-200/80 dark:border-zinc-800 divide-y divide-slate-100 dark:divide-zinc-800">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Loading...
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center px-4">
              <div className="grid size-10 place-items-center rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-400 mb-2">
                <Trash2 className="size-4" />
              </div>
              <p className="text-sm font-semibold text-foreground">Trash is empty</p>
            </div>
          ) : (
            items.map((item) => {
              const subtitle = formatTrashSubtitle(item);
              return (
              <div
                key={item.logId}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/30 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{item.name}</p>
                  {subtitle && (
                    <p className="text-[11px] text-muted-foreground tabular-nums truncate mt-0.5">
                      {subtitle}
                    </p>
                  )}
                  {item.permanentDeleteAt && (
                    <p className="text-[10.5px] text-rose-500/90 dark:text-rose-400 mt-0.5 tabular-nums">
                      Expires {new Date(item.permanentDeleteAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={restoringId === item.logId}
                  onClick={() => void handleRestore(item)}
                  className="h-8 rounded-full px-3.5 text-xs font-semibold gap-1.5 shrink-0 border-[#0D9488]/30 text-[#0D9488] hover:bg-[#E6F4F1] dark:text-teal-300 dark:hover:bg-teal-950/50 cursor-pointer"
                >
                  {restoringId === item.logId ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="size-3.5" />
                  )}
                  Restore
                </Button>
              </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function StudentTrashDialog(props: Omit<EntityTrashDialogProps, "resource">) {
  return <EntityTrashDialog resource="student" {...props} />;
}
