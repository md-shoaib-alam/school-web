import { Button } from "@/components/ui/button";
import { Check, Edit2, Loader2 } from "lucide-react";

interface UserDetailSheetFooterProps {
  isEditing: boolean;
  isSaving: boolean;
  onOpenChange: (open: boolean) => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
}

export function UserDetailSheetFooter({
  isEditing,
  isSaving,
  onOpenChange,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
}: UserDetailSheetFooterProps) {
  return (
    <div className="px-5 py-3.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-end gap-2 bg-slate-50/50 dark:bg-zinc-900/50 shrink-0">
      {!isEditing ? (
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-9 px-5 rounded-full bg-white dark:bg-zinc-900 hover:bg-slate-50 text-foreground font-semibold text-xs shadow-2xs cursor-pointer"
          >
            Close
          </Button>

          <Button
            type="button"
            onClick={onStartEdit}
            className="h-9 px-5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Edit2 className="size-3.5" />
            <span>Edit User</span>
          </Button>
        </>
      ) : (
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onCancelEdit}
            disabled={isSaving}
            className="h-9 px-5 rounded-full bg-white dark:bg-zinc-900 hover:bg-slate-50 text-foreground font-semibold text-xs shadow-2xs cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={onSaveEdit}
            disabled={isSaving}
            className="h-9 px-5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check className="size-3.5" />
                <span>Save Changes</span>
              </>
            )}
          </Button>
        </>
      )}
    </div>
  );
}
