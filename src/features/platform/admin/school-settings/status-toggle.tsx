import React from "react";
import { Switch } from "@/components/ui/switch";

interface StatusToggleProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export function StatusToggle({ enabled, onToggle }: StatusToggleProps) {
  return (
    <label className="inline-flex items-center gap-2.5 shrink-0 cursor-pointer select-none">
      <span
        className={`text-xs font-medium transition-colors ${
          enabled
            ? "text-brand dark:text-blue-300"
            : "text-muted-foreground"
        }`}
      >
        {enabled ? "On" : "Off"}
      </span>
      <Switch checked={enabled} onCheckedChange={onToggle} />
    </label>
  );
}
