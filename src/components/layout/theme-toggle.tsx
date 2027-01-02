"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { SunMedium } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MoonIcon({
  className,
  strokeWidth = 1.9,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646Z"
        transform="translate(0.6 -0.3)"
      />
    </svg>
  );
}

/**
 * Header quick toggle between light and dark mode.
 */
export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(timer);
  }, []);

  const isDark = mounted && (resolvedTheme || theme) === "dark";
  const nextTheme = isDark ? "light" : "dark";
  const label = !mounted ? "Toggle theme" : `Switch to ${nextTheme} mode`;
  const Icon = isDark ? MoonIcon : SunMedium;

  return (
    <Button
      type="button"
      variant="ghost"
      title={label}
      aria-label={label}
      onClick={() => setTheme(nextTheme)}
      className="size-8.5 sm:size-9 shrink-0 rounded-full border bg-card/80 text-foreground hover:bg-muted shadow-2xs cursor-pointer"
    >
      <Icon className={isDark ? "size-[17px]" : "size-4"} strokeWidth={1.9} />
    </Button>
  );
}
