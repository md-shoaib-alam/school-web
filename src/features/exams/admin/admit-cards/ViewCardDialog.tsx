"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Printer, FileText, Download, Loader2 } from "lucide-react";
import { AdmitCardVisual } from "./AdmitCardVisual";

interface ViewCardDialogProps {
  card: any | null;
  onOpenChange: (open: boolean) => void;
  onPrint: () => void;
  onDownload: () => void;
  downloading: boolean;
  templateId?: string;
}

export function ViewCardDialog({
  card,
  onOpenChange,
  onPrint,
  onDownload,
  downloading,
  templateId = 'classic_quad',
}: ViewCardDialogProps) {
  return (
    <Dialog open={!!card} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[780px] max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 p-0 gap-0">
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-slate-100 dark:border-zinc-800 px-5 py-3.5 flex items-center justify-between gap-3">
          <DialogTitle className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2.5 min-w-0">
            <div className="size-8 rounded-full bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
              <FileText className="size-4" />
            </div>
            <span className="truncate">
              Admit Card · <span className="text-[#0D9488] dark:text-[#2DD4BF]">{card?.student.name}</span>
            </span>
          </DialogTitle>
          <DialogDescription className="sr-only">
            Preview and print student admit card.
          </DialogDescription>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            className="size-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 shrink-0 cursor-pointer"
          >
            <X className="size-4" />
          </Button>
        </div>

        {card && (
          <div className="p-4 sm:p-6 flex flex-col items-center gap-5 bg-slate-50/70 dark:bg-zinc-950/60">
            <div className="w-full overflow-x-auto flex justify-center">
              <div className="scale-[0.82] sm:scale-100 origin-top shadow-lg rounded-xl overflow-hidden bg-white p-3 sm:p-4 border border-slate-200/70">
                <AdmitCardVisual card={card} templateId={templateId} />
              </div>
            </div>
            
            <div className="flex items-center gap-2.5 w-full justify-center max-w-sm">
              <Button
                variant="outline"
                onClick={onPrint}
                className="hidden lg:inline-flex flex-1 gap-2 rounded-full h-10 text-xs sm:text-sm font-semibold border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <Printer className="size-4" />
                Print
              </Button>
              
              <Button
                onClick={onDownload}
                disabled={downloading}
                className="flex-1 gap-2 rounded-full h-10 bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-sm text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {downloading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Download className="size-4" />
                )}
                Download PDF
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
