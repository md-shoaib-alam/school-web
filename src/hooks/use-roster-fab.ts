"use client";

import { useCallback, useState } from "react";

export function useRosterFab() {
  const [showFab, setShowFab] = useState(false);

  // The list can mount after a skeleton and unmount while a profile is open.
  const headerRef = useCallback((header: HTMLDivElement) => {
    const root = header.closest("main");
    if (typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(([entry]) => {
        setShowFab(!entry.isIntersecting && entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0));
      }, { root });
      observer.observe(header);
      return () => {
        observer.disconnect();
        setShowFab(false);
      };
    }

    const scroller = root ?? window;
    const update = () => {
      setShowFab(header.getBoundingClientRect().bottom <= (root?.getBoundingClientRect().top ?? 0));
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      scroller.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      setShowFab(false);
    };
  }, []);

  return { headerRef, showFab };
}
