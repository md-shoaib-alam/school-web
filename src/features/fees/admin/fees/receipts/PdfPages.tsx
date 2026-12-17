"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentLoadingTask } from "pdfjs-dist";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

export function PdfPages({ url, label }: { url: string; label: string }) {
  const pages = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("Loading preview…");
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const container = pages.current!;
    let closed = false;
    let task: PDFDocumentLoadingTask | undefined;

    async function render() {
      const pdfjs = await import("pdfjs-dist");
      if (closed) return;
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url
      ).href;
      task = pdfjs.getDocument({ url, isEvalSupported: false });
      const pdf = await task.promise;
      for (let number = 1; number <= pdf.numPages; number++) {
        const page = await pdf.getPage(number);
        if (closed) return;
        const width = Math.min(1800, Math.max(container.clientWidth, 420) * Math.max(2, window.devicePixelRatio));
        const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        canvas.className = "block w-full h-auto bg-white shadow-sm rounded-sm";
        canvas.setAttribute("aria-label", label + " page " + number + " of " + pdf.numPages);
        await page.render({ canvas, viewport }).promise;
        if (closed) return;
        container.append(canvas);
        page.cleanup();
        setStatus("");
      }
    }

    render().catch(() => {
      if (!closed) setStatus("Preview unavailable. Use Download PDF to open the file.");
    });
    return () => {
      closed = true;
      container.replaceChildren();
      void task?.destroy();
    };
  }, [url, label]);

  useEffect(() => {
    const container = pages.current;
    if (!container) return;
    for (const child of Array.from(container.children)) {
      if (child instanceof HTMLCanvasElement) {
        child.className =
          zoom === 1
            ? "block max-h-[64dvh] sm:max-h-[72dvh] w-auto max-w-full mx-auto bg-white shadow-sm rounded-sm"
            : "block w-full h-auto bg-white shadow-sm rounded-sm";
      }
    }
  }, [zoom, status]);

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border bg-muted/60">
      <div className="hidden sm:flex items-center justify-between gap-2 border-b bg-background/80 px-2.5 py-1.5 text-xs">
        <span className="text-muted-foreground font-medium">
          {zoom === 1 ? "Fit to view" : `${Math.round(zoom * 100)}%`}
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 rounded-md"
            disabled={zoom <= MIN_ZOOM}
            onClick={() => setZoom(z => Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2)))}
            aria-label="Zoom out"
          >
            <ZoomOut className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 rounded-md text-xs font-semibold tabular-nums"
            disabled={zoom === 1}
            onClick={() => setZoom(1)}
            title="Reset zoom"
          >
            <RotateCcw className="size-3 mr-1" aria-hidden="true" />
            Reset
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 rounded-md"
            disabled={zoom >= MAX_ZOOM}
            onClick={() => setZoom(z => Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2)))}
            aria-label="Zoom in"
          >
            <ZoomIn className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="max-h-[66dvh] sm:max-h-[74dvh] overflow-auto no-scrollbar p-1.5 sm:p-2">
        <div
          ref={pages}
          className="mx-auto space-y-2 transition-[width] duration-150"
          style={zoom > 1 ? { width: `${Math.round(zoom * 100)}%` } : undefined}
        />
        {status && (
          status === "Loading preview…" ? (
            <div className="space-y-2 p-3" aria-busy="true">
              <span className="sr-only" role="status">{status}</span>
              <Skeleton className="h-64 sm:h-96 w-full rounded-md" />
            </div>
          ) : (
            <p role="status" className="p-6 text-center text-sm">{status}</p>
          )
        )}
      </div>
    </div>
  );
}
