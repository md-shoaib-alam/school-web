import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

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
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onTabChange(tab.key)}
              className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'border border-[#0D9488]/40 bg-[#E6F4F1] text-[#0D9488] font-semibold dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-700'
                  : 'border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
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
