"use client";

import { useCallback, useEffect, useState } from "react";

const BOTTOM_HIDE_THRESHOLD = 110;

export function useRosterFab() {
  const [pastHeader, setPastHeader] = useState(false);
  const [nearBottom, setNearBottom] = useState(false);
  const [scrollRoot, setScrollRoot] = useState<HTMLElement | null>(null);

  // The list can mount after a skeleton and unmount while a profile is open.
  const headerRef = useCallback((header: HTMLDivElement) => {
    const root = header.closest("main");
    setScrollRoot(root);

    if (typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(([entry]) => {
        setPastHeader(!entry.isIntersecting && entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0));
      }, { root });
      observer.observe(header);
      return () => {
        observer.disconnect();
        setPastHeader(false);
      };
    }

    const scroller = root ?? window;
    const update = () => {
      setPastHeader(header.getBoundingClientRect().bottom <= (root?.getBoundingClientRect().top ?? 0));
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      scroller.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      setPastHeader(false);
    };
  }, []);

  // Hide the FAB when scrolled near the bottom so it never overlaps pagination.
  useEffect(() => {
    const scroller: HTMLElement | Window = scrollRoot ?? window;
    const checkBottom = () => {
      if (scrollRoot) {
        const remaining = scrollRoot.scrollHeight - scrollRoot.scrollTop - scrollRoot.clientHeight;
        setNearBottom(remaining <= BOTTOM_HIDE_THRESHOLD);
      } else {
        const remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
        setNearBottom(remaining <= BOTTOM_HIDE_THRESHOLD);
      }
    };
    checkBottom();
    scroller.addEventListener("scroll", checkBottom, { passive: true });
    window.addEventListener("resize", checkBottom);
    return () => {
      scroller.removeEventListener("scroll", checkBottom);
      window.removeEventListener("resize", checkBottom);
    };
  }, [scrollRoot]);

  return { headerRef, showFab: pastHeader && !nearBottom };
}
