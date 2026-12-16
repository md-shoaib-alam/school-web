import {
  History,
  Layers,
  Receipt,
  Tag,
  Percent,
  Settings,
  Wallet,
  RotateCcw,
  Bus,
  Users,
  MapPin,
  CalendarDays,
} from "lucide-react";

export const feeSections = [
  [
    { id: "fees", label: "Set Fees", icon: Layers },
    { id: "fee-categories", label: "Categories", icon: Tag },
    { id: "fee-concessions", label: "Concessions", icon: Percent },
    { id: "payment-settings", label: "Settings", icon: Settings, adminOnly: true },
  ],
  [
    { id: "check-payments", label: "Payments", icon: History },
    { id: "check-receipt", label: "Receipts", icon: Receipt },
    { id: "daily-cash", label: "Daily Cash", icon: Wallet, adminOnly: true },
    { id: "refunds", label: "Refunds", icon: RotateCcw, adminOnly: true },
  ],
  [
    { id: "transport-fee", label: "Routes", icon: Bus },
    { id: "transport-students", label: "Students", icon: Users },
    { id: "transport-billing", label: "Billing", icon: CalendarDays, adminOnly: true },
    { id: "transport-rides", label: "Ride Updates", icon: MapPin, adminOnly: true },
  ],
] as const;

export type FeeScreen = (typeof feeSections)[number][number]["id"];

export function feeGroup(screen: string) {
  return feeSections.find((group) => group.some((tab) => tab.id === screen));
}

export function feeTabs(screen: FeeScreen, admin: boolean) {
  return feeGroup(screen)?.filter((tab) => admin || !("adminOnly" in tab)) ?? [];
}

const tabKeys: Record<FeeScreen, string> = {
  fees: "setup",
  "fee-categories": "categories",
  "fee-concessions": "concessions",
  "payment-settings": "settings",
  "check-payments": "payments",
  "check-receipt": "receipts",
  "daily-cash": "daily-cash",
  refunds: "refunds",
  "transport-fee": "routes",
  "transport-students": "students",
  "transport-billing": "billing",
  "transport-rides": "rides",
};

export function feeTabHref(slug: string, screen: FeeScreen) {
  const root = feeGroup(screen)![0].id;
  return `/${encodeURIComponent(slug)}/${root}` + (screen === root ? "" : `?tab=${tabKeys[screen]}`);
}

// Old bookmarks still open their original screen. Only allow tabs in this group and role.
export function resolveFeeTab(screen: string, key: string | null, admin: boolean) {
  const group = feeGroup(screen);
  if (!group) return screen;
  const allowed = feeTabs(group[0].id, admin);
  return (
    allowed.find((tab) => tabKeys[tab.id] === key)?.id ??
    allowed.find((tab) => tab.id === screen)?.id ??
    group[0].id
  );
}
