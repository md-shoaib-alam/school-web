import { useLayoutEffect, useRef } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { usePillSlider } from '@/lib/pill-slider';

export type TabType = 'all' | 'upcoming' | 'in_progress' | 'completed' | 'draft';

interface ActiveExamsTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}

const tabs: { key: TabType; label: string }[] = [
  { key: 'all', label: 'All Exams' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
  { key: 'draft', label: 'Drafts' },
];

export function ActiveExamsTabs({
  activeTab,
  onTabChange,
  searchQuery = '',
  onSearchChange,
}: ActiveExamsTabsProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const activePillRef = useRef<HTMLDivElement>(null);
  const prevTabRef = useRef(activeTab);
  const place = usePillSlider(boxRef);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || (box.offsetWidth === 0 && box.offsetHeight === 0)) return;
    const activeEl = box.querySelector<HTMLElement>("[data-nav][data-active='true']");
    const tabChanged = prevTabRef.current !== activeTab;
    prevTabRef.current = activeTab;
    place(activePillRef.current, activeEl, !tabChanged);
  }, [activeTab, place]);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const box = boxRef.current;
    if (!box) return;
    let lastW = box.offsetWidth;
    const observer = new ResizeObserver(() => {
      if (box.offsetWidth === 0 && box.offsetHeight === 0) return;
      if (Math.abs(box.offsetWidth - lastW) < 12) return;
      lastW = box.offsetWidth;
      place(
        activePillRef.current,
        box.querySelector<HTMLElement>("[data-nav][data-active='true']"),
        true
      );
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [place]);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
      <div
        ref={boxRef}
        className="relative flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0 select-none"
      >
        <div
          ref={activePillRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-0 rounded-full border border-brand/50 bg-brand/10 dark:bg-brand/25 dark:border-blue-400/50 opacity-0 will-change-transform"
        />
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              data-nav=""
              data-active={isActive ? 'true' : undefined}
              aria-pressed={isActive}
              onClick={() => onTabChange(tab.key)}
              className={`relative z-10 h-8 px-3.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                isActive
                  ? 'border-transparent bg-transparent text-brand dark:text-blue-300'
                  : 'border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {onSearchChange && (
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 pointer-events-none" />
          <Input
            placeholder="Search exams..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 pr-4 h-9 text-xs bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 rounded-full w-full shadow-2xs"
          />
        </div>
      )}
    </div>
  );
}
