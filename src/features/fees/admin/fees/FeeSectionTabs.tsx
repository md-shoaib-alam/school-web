"use client";

import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from "react";
import { useParams } from "next/navigation";
import { feeTabHref, feeTabs, type FeeScreen } from "./navigation";
import { useAppStore } from "@/store/use-app-store";
import { usePillSlider } from "@/lib/pill-slider";

import { createPortal } from "react-dom";

export const FeeActionSlot = createContext<HTMLDivElement | null>(null);

export function FeeActions({ right }: { right?: ReactNode }) {
  const slot = useContext(FeeActionSlot);
  return slot && right ? createPortal(right, slot) : null;
}

export function FeeSectionTabs({
  active,
  belowHeader = true,
  right,
}: {
  active: FeeScreen;
  belowHeader?: boolean;
  right?: ReactNode;
}) {
  const { slug } = useParams<{ slug: string }>();
  const role = useAppStore((state) => state.currentUser?.role);
  const tabs = feeTabs(active, role === "admin" || role === "super_admin");

  const tabContainerRef = useRef<HTMLDivElement>(null);
  const activePill = useRef<HTMLDivElement>(null);
  const hoverPill = useRef<HTMLDivElement>(null);
  const hovered = useRef<HTMLElement | null>(null);
  const place = usePillSlider(tabContainerRef);

  const settings = tabs.find((tab) => tab.id === "payment-settings");
  const mainTabs = settings ? tabs.filter((tab) => tab !== settings) : tabs;

  useLayoutEffect(() => {
    const box = tabContainerRef.current;
    if (!box || (box.offsetWidth === 0 && box.offsetHeight === 0)) return;
    const activeEl = box.querySelector<HTMLElement>("[data-tab][data-active='true']");
    place(activePill.current, activeEl);
    place(hoverPill.current, hovered.current && !hovered.current.dataset.active ? hovered.current : null);
  }, [active, place, mainTabs.length]);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const box = tabContainerRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      if (box.offsetWidth === 0 && box.offsetHeight === 0) return;
      place(activePill.current, box.querySelector<HTMLElement>("[data-tab][data-active='true']"), true);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [place]);

  const navigateTab = (event: React.MouseEvent<HTMLAnchorElement>, tabId: FeeScreen) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    if (tabId !== active) window.history.pushState(null, "", event.currentTarget.href);
  };

  const renderTab = (tab: (typeof tabs)[number]) => {
    const Icon = tab.icon;
    const isActive = active === tab.id;
    return (
      <a
        key={tab.id}
        href={feeTabHref(slug, tab.id)}
        role="tab"
        data-tab
        data-active={isActive ? "true" : undefined}
        aria-selected={isActive}
        onClick={(event) => navigateTab(event, tab.id)}
        className={`relative z-20 inline-flex items-center justify-center gap-1.5 sm:gap-2 h-9 px-1.5 sm:px-3 lg:px-4 min-w-0 rounded-full text-[11px] sm:text-[13px] font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
          isActive
            ? "text-white"
            : "text-slate-600 dark:text-zinc-400 hover:text-brand dark:hover:text-blue-300"
        }`}
      >
        <Icon className="hidden md:block size-4 shrink-0" aria-hidden="true" />
        <span className="truncate">{tab.label}</span>
      </a>
    );
  };

  const SettingsIcon = settings?.icon;

  return (
    <div
      className={`sticky ${
        belowHeader ? "top-8 lg:top-6" : "-top-2.5 sm:-top-4 lg:-top-6 -mt-1.5 sm:-mt-2.5 lg:-mt-4"
      } z-20 -mx-2.5 px-2.5 sm:-mx-4 sm:px-4 lg:-mx-6 lg:px-6 py-1.5 bg-background/95 backdrop-blur-md sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3`}
    >
      <div
        ref={tabContainerRef}
        role="tablist"
        aria-label="Fee sections"
        className="relative flex items-center gap-2 sm:gap-2.5 min-w-0 select-none"
        onPointerOver={(event) => {
          const target = (event.target as HTMLElement).closest<HTMLElement>("[data-tab]");
          hovered.current = target ?? null;
          place(hoverPill.current, target && !target.dataset.active ? target : null);
        }}
        onPointerLeave={() => {
          hovered.current = null;
          place(hoverPill.current, null);
        }}
      >
        {/* Main tabs capsule track */}
        <div
          className={`relative grid ${
            mainTabs.length >= 4
              ? "grid-cols-4"
              : mainTabs.length === 3
                ? "grid-cols-3"
                : "grid-cols-2"
          } rounded-full sm:inline-flex items-center gap-1 ${
            settings ? "flex-1 min-w-0 sm:flex-none sm:w-fit" : "w-full sm:w-fit"
          } border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs`}
        >
          {mainTabs.map(renderTab)}
        </div>

        {/* Settings separate capsule — kept inside tabContainerRef so the active pill glides across the gap */}
        {settings && SettingsIcon && (
          <div className="shrink-0 rounded-full border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-2xs">
            <a
              href={feeTabHref(slug, settings.id)}
              role="tab"
              data-tab
              data-active={active === settings.id ? "true" : undefined}
              aria-label={settings.label}
              aria-selected={active === settings.id}
              onClick={(event) => navigateTab(event, settings.id)}
              className={`relative z-20 inline-flex items-center justify-center gap-2 size-9 sm:w-auto sm:h-9 sm:px-3.5 rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                active === settings.id
                  ? "text-white"
                  : "text-slate-600 dark:text-zinc-400 hover:text-brand dark:hover:text-blue-300"
              }`}
            >
              <SettingsIcon className="size-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{settings.label}</span>
            </a>
          </div>
        )}

        {/* Sliding Hover Pill (sits above capsule backgrounds, below labels) */}
        <div
          ref={hoverPill}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-10 rounded-full bg-brand/10 dark:bg-brand/20 opacity-0 will-change-transform"
        />

        {/* Sliding Active Pill */}
        <div
          ref={activePill}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-10 rounded-full bg-brand opacity-0 shadow-sm shadow-brand/25 will-change-transform"
        />
      </div>
      {right && <div className="flex items-center gap-2 shrink-0 empty:hidden">{right}</div>}
    </div>
  );
}
