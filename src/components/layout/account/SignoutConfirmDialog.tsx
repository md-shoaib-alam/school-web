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
import { Badge } from "@/components/ui/badge";
import { Loader2, LogOut, UserMinus } from "lucide-react";

export type SignoutMode = "remove" | "logout";

interface SignoutConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: SignoutMode;
  /** The account the action is about. */
  name: string;
  /** How many other accounts this browser still holds. */
  others: number;
  busy: boolean;
  onConfirm: () => void;
}

export function SignoutConfirmDialog({
  open,
  onOpenChange,
  mode,
  name,
  others,
  busy,
  onConfirm,
}: SignoutConfirmDialogProps) {
  const isRemove = mode === "remove";
  const Icon = isRemove ? UserMinus : LogOut;

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onOpenChange(false);
      }}
    >
      <AlertDialogContent className="w-[calc(100%-2.5rem)] sm:max-w-[340px] rounded-3xl p-6 gap-0 border border-slate-200/90 dark:border-zinc-800 shadow-xl">
        <AlertDialogHeader className="items-center text-center p-0 gap-1.5">
          <span className="mb-1 flex size-11 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
            <Icon className="size-5" />
          </span>
          <AlertDialogTitle className="text-base font-bold text-foreground tracking-tight">
            {isRemove ? "Remove this account?" : "Log out?"}
          </AlertDialogTitle>
          <Badge variant="secondary" className="rounded-full px-3 py-0.5 mb-1 max-w-full truncate text-[11px] font-semibold">
            {name}
          </Badge>
          {/* The remove confirmation is title + name only; the sentence stays for screen readers. */}
          <AlertDialogDescription
            className={isRemove ? "sr-only" : "text-xs text-muted-foreground leading-relaxed"}
          >
            {isRemove ? (
              <>
                Removes <strong className="text-foreground">{name}</strong> from this browser and
                revokes their saved session.
              </>
            ) : (
              <>
                Log <strong className="text-foreground">{name}</strong> out of this browser. Their
                session is revoked,{" "}
                {others > 0
                  ? "and you will be switched to another account still held here."
                  : "and you will land on the sign-in page."}
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="bg-transparent p-0 pt-5 grid grid-cols-2 gap-2.5">
          <AlertDialogCancel
            disabled={busy}
            className="m-0 h-9 w-full cursor-pointer rounded-full border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-zinc-800 shadow-none"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={busy}
            onClick={(event) => {
              event.preventDefault();
              onConfirm();
            }}
            className="h-9 w-full cursor-pointer rounded-full bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700 shadow-none"
          >
            {busy ? (
              <>
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                {isRemove ? "Removing..." : "Logging out..."}
              </>
            ) : isRemove ? (
              "Yes, Remove"
            ) : (
              "Yes, Log out"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
