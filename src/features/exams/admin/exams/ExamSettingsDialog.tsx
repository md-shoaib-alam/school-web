'use client';

import { useEffect, useState } from 'react';
import { Settings, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

export interface ExamDefaultSettings {
  expiryDays: number | null;
  publishToStudents: boolean;
  publishToParents: boolean;
}

const STORAGE_KEY = 'exam_default_settings_v1';

const DEFAULT_SETTINGS: ExamDefaultSettings = {
  expiryDays: 7,
  publishToStudents: true,
  publishToParents: true,
};

export function loadExamDefaultSettings(): ExamDefaultSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      expiryDays:
        parsed.expiryDays === null || typeof parsed.expiryDays === 'number'
          ? parsed.expiryDays
          : 7,
      publishToStudents: typeof parsed.publishToStudents === 'boolean' ? parsed.publishToStudents : true,
      publishToParents: typeof parsed.publishToParents === 'boolean' ? parsed.publishToParents : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveExamDefaultSettings(next: ExamDefaultSettings) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

interface ExamSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExamSettingsDialog({ open, onOpenChange }: ExamSettingsDialogProps) {
  const [expiryDays, setExpiryDays] = useState<number | null>(7);
  const [publishToStudents, setPublishToStudents] = useState(true);
  const [publishToParents, setPublishToParents] = useState(true);

  const [wasOpen, setWasOpen] = useState(false);
  if (wasOpen !== (open)) {
    setWasOpen(open);
    if (open) {
      const saved = loadExamDefaultSettings();
      setExpiryDays(saved.expiryDays);
      setPublishToStudents(saved.publishToStudents);
      setPublishToParents(saved.publishToParents);
    }
  }

  const handleSave = () => {
    saveExamDefaultSettings({ expiryDays, publishToStudents, publishToParents });
    toast.success('Exam settings saved');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-3xl p-5 sm:p-6 gap-5">
        <DialogHeader className="text-left space-y-1">
          <DialogTitle className="flex items-center gap-2.5 text-base font-bold">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E6F4F1] text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]">
              <Settings className="size-4" />
            </span>
            Exam Settings
          </DialogTitle>
          <DialogDescription className="text-xs pl-10.5">
            Default visibility options applied when publishing results.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Default Result Visibility
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: '7 Days', value: 7 as number | null },
                { label: '30 Days', value: 30 as number | null },
                { label: 'Never expire', value: null as number | null },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setExpiryDays(opt.value)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    expiryDays === opt.value
                      ? 'bg-[#E6F4F1] text-[#0F766E] border-[#0D9488]/40 dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]'
                      : 'bg-background text-muted-foreground border-border hover:bg-muted/60'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-zinc-800">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Default Audience
            </p>
            <div className="flex items-center gap-5">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-foreground select-none">
                <Checkbox
                  checked={publishToStudents}
                  onCheckedChange={(c) => setPublishToStudents(!!c)}
                />
                Students
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-foreground select-none">
                <Checkbox
                  checked={publishToParents}
                  onCheckedChange={(c) => setPublishToParents(!!c)}
                />
                Parents
              </label>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-row gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-9 rounded-full px-4 text-xs flex-1 sm:flex-initial"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            className="h-9 rounded-full px-5 text-xs font-semibold bg-[#0D9488] hover:bg-[#0F766E] text-white gap-1.5 flex-1 sm:flex-initial cursor-pointer"
          >
            <Check className="size-3.5" />
            Save Settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
