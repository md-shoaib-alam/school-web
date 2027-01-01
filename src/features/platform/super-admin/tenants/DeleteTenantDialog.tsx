import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";
import { Tenant } from "./types";

interface DeleteTenantDialogProps {
  deleteOpen: boolean;
  onDeleteOpenChange: (open: boolean) => void;
  deletingTenant: Tenant | null;
  onDeleteConfirm: () => void;
}

export function DeleteTenantDialog({
  deleteOpen,
  onDeleteOpenChange,
  deletingTenant,
  onDeleteConfirm,
}: DeleteTenantDialogProps) {
  return (
    <AlertDialog open={deleteOpen} onOpenChange={onDeleteOpenChange}>
      <AlertDialogContent className="w-[calc(100%-2rem)] sm:max-w-[420px] rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-card p-5 sm:p-6 gap-5">
        <AlertDialogHeader className="p-0 items-start text-left space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Trash2 className="size-5" />
            </div>
            <AlertDialogTitle className="text-base font-bold text-foreground">
              Delete School
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-xs text-muted-foreground leading-relaxed">
            Are you sure you want to delete{" "}
            <strong className="font-semibold text-foreground">
              {deletingTenant?.name}
            </strong>
            ? This will permanently remove the school and all associated data.
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex flex-row items-center justify-end gap-2.5 bg-transparent rounded-none p-0 pt-4 border-t border-slate-100 dark:border-zinc-800/80">
          <AlertDialogCancel
            onClick={() => onDeleteOpenChange(false)}
            className="h-10 px-5 rounded-full text-xs font-semibold border-slate-200/90 dark:border-zinc-700 cursor-pointer mt-0"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className="h-10 px-5 rounded-full text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white border-none cursor-pointer"
            onClick={onDeleteConfirm}
          >
            Delete School
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
