"use client";

import { useEffect, useState } from "react";
import { Trash2, RotateCcw, Loader2, ShieldCheck } from "lucide-react";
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

interface TrashStudentItem {
  logId: string;
  studentId: string;
  name: string;
  rollNumber: string;
  admissionNo: string;
  className: string;
  deletedAt: string;
  status: string;
}

interface StudentTrashDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRestored?: () => void;
}

export function StudentTrashDialog({
  open,
  onOpenChange,
  onRestored,
}: StudentTrashDialogProps) {
  const [items, setItems] = useState<TrashStudentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const loadTrash = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/ai-chat/trash?resource=student");
      if (!res.ok) {
        setItems([]);
        return;
      }
      const data = await res.json();
      setItems(Array.isArray(data?.items) ? data.items : []);
    } catch {
      toast.error("Failed to load trash students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      void loadTrash();
    }
  }, [open]);

  const handleRestore = async (item: TrashStudentItem) => {
    setRestoringId(item.logId);
    try {
      const res = await apiFetch(`/api/ai-chat/trash/${encodeURIComponent(item.logId)}/restore`, {
        method: "POST",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "Failed to restore student");
      }
      toast.success("Student restored", { description: `${item.name} is active again.` });
      setItems((prev) => prev.filter((x) => x.logId !== item.logId));
      onRestored?.();
    } catch (err: any) {
      toast.error(err?.message || "Failed to restore student");
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl rounded-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trash2 className="size-5 text-rose-500" />
            Student Trash (Protected Backup)
          </DialogTitle>
          <DialogDescription className="text-xs">
            Deleted students are safely kept here and cannot be permanently deleted. Click Restore to bring a student back to Active.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-[11px] text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="size-4 shrink-0" />
          <span>Protected temp backup — permanent delete is disabled so no student is ever lost by mistake.</span>
        </div>

        <div className="flex-1 min-h-[160px] overflow-y-auto rounded-xl border border-border/70 divide-y divide-border/60">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Loading trash...
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <Trash2 className="size-7 text-muted-foreground/40 mb-2" />
              <p className="text-sm font-medium text-foreground">Trash is empty</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Any student removed via AI chat will appear here safely for recovery.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.logId}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/30 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{item.name}</p>
                  <p className="text-[11px] text-muted-foreground tabular-nums truncate">
                    Roll {item.rollNumber} · {item.className} · Adm {item.admissionNo}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={restoringId === item.logId}
                  onClick={() => void handleRestore(item)}
                  className="h-8 rounded-lg px-3 text-xs gap-1.5 shrink-0 cursor-pointer"
                >
                  {restoringId === item.logId ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="size-3.5" />
                  )}
                  Restore
                </Button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
