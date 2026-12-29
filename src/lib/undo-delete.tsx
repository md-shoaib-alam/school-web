"use client";

import type { CSSProperties } from "react";
import type { QueryClient, QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";

interface UndoableDeleteOptions {
  queryClient: QueryClient;
  queryKey: QueryKey;
  id: string;
  message: string;
  restoreMessage?: string;
  errorMessage?: string;
  duration?: number;
  onCommit: () => Promise<boolean>;
  onAfterCommit?: () => void;
}

const ARRAY_KEYS = [
  "data",
  "items",
  "receipts",
  "categories",
  "structures",
  "concessions",
];

function removeItemFromCache(data: unknown, id: string): unknown {
  if (Array.isArray(data)) {
    return data.filter((item: any) => item?.id !== id);
  }
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const key of ARRAY_KEYS) {
      if (Array.isArray(obj[key])) {
        return {
          ...obj,
          [key]: (obj[key] as any[]).filter((item) => item?.id !== id),
        };
      }
    }
  }
  return data;
}

export function UndoActionButton({
  duration,
  onUndo,
}: {
  duration: number;
  onUndo: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onUndo}
      className="relative inline-flex items-center justify-center rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-[11px] font-bold px-3 h-[26px] ml-1.5 shrink-0 cursor-pointer transition-colors"
    >
      <svg
        className="copy-ring text-[#0D9488] dark:text-[#2DD4BF]"
        aria-hidden="true"
        style={{ "--copy-ring-ms": `${duration}ms` } as CSSProperties}
      >
        <rect x={0} y={0} width="100%" height="100%" rx={14} ry={14} pathLength={100} />
      </svg>
      <span>Undo</span>
    </button>
  );
}

/**
 * Optimistically removes an item from matching React Query caches and shows
 * a toast with an Undo button (with a draining countdown ring). The actual
 * delete runs when the toast closes unless the user clicks Undo.
 */
export function undoableDelete({
  queryClient,
  queryKey,
  id,
  message,
  restoreMessage = "Restored",
  errorMessage = "Failed to delete",
  duration = 4500,
  onCommit,
  onAfterCommit,
}: UndoableDeleteOptions) {
  const snapshots = queryClient.getQueriesData({ queryKey });
  queryClient.setQueriesData({ queryKey }, (old) => removeItemFromCache(old, id));

  let undone = false;
  let committed = false;

  const restore = () => {
    for (const [key, prev] of snapshots) {
      queryClient.setQueryData(key, prev);
    }
  };

  const commit = async () => {
    if (undone || committed) return;
    committed = true;
    clearTimeout(timer);
    try {
      const ok = await onCommit();
      if (!ok) {
        restore();
        toast.error(errorMessage);
        return;
      }
      queryClient.invalidateQueries({ queryKey });
      onAfterCommit?.();
    } catch {
      restore();
      toast.error(errorMessage);
    }
  };

  const timer = setTimeout(() => {
    void commit();
  }, duration);

  const toastId = toast.success(message, {
    duration,
    action: (
      <UndoActionButton
        duration={duration}
        onUndo={() => {
          if (committed) return;
          undone = true;
          clearTimeout(timer);
          restore();
          toast.dismiss(toastId);
          toast.info(restoreMessage);
        }}
      />
    ),
    onDismiss: () => {
      if (!undone) {
        void commit();
      }
    },
    onAutoClose: () => {
      if (!undone) {
        void commit();
      }
    },
  });
}
