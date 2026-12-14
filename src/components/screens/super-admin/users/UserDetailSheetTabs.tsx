import { Clock3, Settings, UserRound, Users2 } from "lucide-react";
import type { UserDetailTab } from "./user-detail-sheet-model";

interface UserDetailSheetTabsProps {
  activeTab: UserDetailTab;
  setActiveTab: (tab: UserDetailTab) => void;
  relationsLabel: string;
}

export function UserDetailSheetTabs({
  activeTab,
  setActiveTab,
  relationsLabel,
}: UserDetailSheetTabsProps) {
  const tabs: { key: UserDetailTab; label: string; icon: React.ReactNode }[] = [
    { key: "overview", label: "Overview", icon: <UserRound className="size-3.5" /> },
    { key: "activity", label: "Activity", icon: <Clock3 className="size-3.5" /> },
    { key: "relations", label: relationsLabel, icon: <Users2 className="size-3.5" /> },
    { key: "settings", label: "Settings", icon: <Settings className="size-3.5" /> },
  ];

  return (
    <div className="flex items-center gap-1.5 px-5 py-2.5 border-b border-slate-100 dark:border-zinc-800 overflow-x-auto scrollbar-none shrink-0">
      {tabs.map((tab) => {
        const active = activeTab === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              active
                ? "bg-[#E6F4F1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] font-semibold"
                : "text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/70 hover:text-foreground"
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
