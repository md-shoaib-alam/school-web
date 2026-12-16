import { feeTabs, feeGroup, feeTabHref, resolveFeeTab } from "../../features/fees/admin/fees/navigation";
import { expect, test } from "bun:test";
import { navItems } from "./nav-config";
import { matchesNav } from "./nav-sections";

function feeLinks(role: "staff" | "admin") {
  return navItems[role].find((item) => item.key === "fees-group")?.children ?? [];
}

test("four fee links cover setup, collection, status, records and transport", () => {
  for (const role of ["admin", "staff"] as const) {
    expect(feeLinks(role).map((item) => item.key)).toEqual([
      "fees",
      "make-payment",
      "check-payments",
      "transport-fee",
    ]);
  }
});

test("grouped links retain the right sidebar selection and role visibility", () => {
  for (const root of ["fees", "check-payments", "transport-fee"] as const) {
    const staff = feeTabs(root, false).map((tab) => tab.id);
    for (const tab of feeTabs(root, true)) {
      expect(feeGroup(tab.id)?.[0].id).toBe(root);
      expect(staff.includes(tab.id)).toBe(
        !["daily-cash", "refunds", "payment-settings", "transport-billing", "transport-rides"].includes(
          tab.id,
        ),
      );
    }
  }
  expect(feeTabs("transport-fee", true).map((tab) => tab.id)).toEqual([
    "transport-fee",
    "transport-students",
    "transport-billing",
    "transport-rides",
  ]);
});

test("merged fee links remain searchable by the previous screen names", () => {
  for (const role of ["staff", "admin"] as const) {
    const links = feeLinks(role);
    for (const [term, key] of [
      ["fee status", "make-payment"],
      ["make payment", "make-payment"],
      ["fee categories", "fees"],
      ["check receipt", "check-payments"],
      ["check payments", "check-payments"],
    ]) {
      expect(links.find((item) => matchesNav(item.label, item.key, term))?.key).toBe(key);
    }
    expect(links.some((item) => item.key === "check-receipt" || item.key === "fee-categories")).toBe(false);
  }
});

test("fee links round-trip within the current section and respect roles", () => {
  for (const root of ["fees", "check-payments", "transport-fee"] as const) {
    for (const tab of feeTabs(root, true)) {
      const url = new URL(feeTabHref("greenwood", tab.id), "http://localhost");
      expect(url.pathname).toBe("/greenwood/" + root);
      const key = url.searchParams.get("tab");
      expect(resolveFeeTab(root, key, true)).toBe(tab.id);
      expect(resolveFeeTab(tab.id, null, true)).toBe(tab.id);
      expect(resolveFeeTab(root, key, false)).toBe("adminOnly" in tab ? root : tab.id);
    }
  }
  expect(resolveFeeTab("fees", "refunds", true)).toBe("fees");
  expect(resolveFeeTab("make-payment", "categories", true)).toBe("make-payment");
});
