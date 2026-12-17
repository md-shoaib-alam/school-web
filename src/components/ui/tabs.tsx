"use client"

import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"

import { cn } from "@/lib/utils"
import { usePillSlider } from "@/lib/pill-slider"

function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node)
      else if (ref && typeof ref === "object") (ref as React.MutableRefObject<T | null>).current = node
    }
  }
}

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function TabsList({
  className,
  pillClassName,
  children,
  ref,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & { pillClassName?: string }) {
  const listRef = React.useRef<HTMLDivElement>(null)
  const activePill = React.useRef<HTMLDivElement>(null)
  const place = usePillSlider(listRef)

  const sync = React.useCallback(
    (instant = false) => {
      const box = listRef.current
      if (!box || (box.offsetWidth === 0 && box.offsetHeight === 0)) return
      const activeEl = box.querySelector<HTMLElement>('[data-slot="tabs-trigger"][data-state="active"]')
      place(activePill.current, activeEl, instant)
    },
    [place],
  )

  React.useLayoutEffect(() => {
    const box = listRef.current
    if (!box) return
    sync()

    const mut = new MutationObserver(() => sync())
    mut.observe(box, { attributes: true, attributeFilter: ["data-state"], subtree: true })

    const res =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => sync(true))
        : null
    res?.observe(box)

    return () => {
      mut.disconnect()
      res?.disconnect()
    }
  }, [sync])

  return (
    <TabsPrimitive.List
      ref={mergeRefs(listRef, ref)}
      data-slot="tabs-list"
      className={cn(
        "relative bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]",
        className
      )}
      {...props}
    >
      <div
        ref={activePill}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-0 top-0 z-0 rounded-md bg-background dark:bg-input/30 shadow-sm opacity-0 will-change-transform",
          pillClassName
        )}
      />
      {children}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative z-10 dark:data-[state=active]:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring text-foreground dark:text-muted-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
