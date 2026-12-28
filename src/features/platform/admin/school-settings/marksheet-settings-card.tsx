import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings, Eye, Award } from "lucide-react";
import { handleMarksheetPreview } from "./marksheet-preview";
import { StatusToggle } from "./status-toggle";

interface MarksheetSettingsCardProps {
  defaultMarksheetTemplateId: string;
  enableModalMarksheetPreview: boolean;
  onTemplateChange: (val: string) => void;
  onToggleMarksheetPreview: (checked: boolean) => void;
}

export function MarksheetSettingsCard({
  defaultMarksheetTemplateId,
  enableModalMarksheetPreview,
  onTemplateChange,
  onToggleMarksheetPreview,
}: MarksheetSettingsCardProps) {
  return (
    <Card className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-2xs py-0 gap-0">
      <CardHeader className="p-4 sm:p-5 pb-3 space-y-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-blue-300">
            <Award className="size-4" aria-hidden="true" />
          </span>
          <CardTitle className="text-sm sm:text-base font-semibold truncate">
            Marksheet Template Preference
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 pt-0 space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full">
          <div className="flex-1 min-w-0">
            <Select
              value={defaultMarksheetTemplateId}
              onValueChange={onTemplateChange}
            >
              <SelectTrigger
                aria-label="Default marksheet template"
                className="w-full h-9 rounded-full border-slate-200/90 dark:border-zinc-800 bg-background px-3.5 text-xs font-medium shadow-2xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Settings className="size-3.5 text-muted-foreground shrink-0" />
                  <SelectValue placeholder="Choose default marksheet…" />
                </div>
              </SelectTrigger>
              <SelectContent className="max-h-60 rounded-2xl">
                <SelectItem value="classic" className="rounded-xl text-xs">Classic Academy</SelectItem>
                <SelectItem value="modern" className="rounded-xl text-xs">Modern Minimalist</SelectItem>
                <SelectItem value="royal" className="rounded-xl text-xs">Royal Gold Elite</SelectItem>
                <SelectItem value="creative" className="rounded-xl text-xs">Creative Compact</SelectItem>
                <SelectItem value="cbse" className="rounded-xl text-xs">CBSE Public School</SelectItem>
                <SelectItem value="icse" className="rounded-xl text-xs">ICSE Semester Convent</SelectItem>
                <SelectItem value="stateboard" className="rounded-xl text-xs">State Board Green-Elite</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-9 rounded-full border-brand/30 text-brand hover:bg-brand/10 dark:text-blue-300 dark:hover:bg-brand/20 gap-1.5 font-semibold text-xs px-3.5 shrink-0 cursor-pointer"
            onClick={() => handleMarksheetPreview(defaultMarksheetTemplateId)}
          >
            <Eye className="size-3.5" />
            Preview Template
          </Button>
        </div>

        <div className="flex items-center justify-between gap-4 px-4 py-3.5 bg-slate-50/80 dark:bg-white/[0.03] rounded-xl border border-slate-200/70 dark:border-white/[0.07] hover:border-slate-300/80 dark:hover:border-white/15 transition-colors">
          <div className="space-y-1 min-w-0">
            <h4 className="text-[13px] font-semibold text-foreground leading-tight">
              Marksheet Preview Mode
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Show previews in a popup modal
            </p>
          </div>

          <StatusToggle
            enabled={enableModalMarksheetPreview}
            onToggle={onToggleMarksheetPreview}
          />
        </div>
      </CardContent>
    </Card>
  );
}
