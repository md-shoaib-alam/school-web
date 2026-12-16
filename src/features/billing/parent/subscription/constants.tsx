import { PARENT_PLANS } from "@/features/billing/lib/billing-constants";

export const PLANS = PARENT_PLANS;

export const PRICE_LOOKUP: Record<string, Record<string, number>> = {
  monthly: {
    basic: 0,
    standard: 19,
    premium: 49,
  },
  quarterly: {
    basic: 0,
    standard: 49,
    premium: 129,
  },
  yearly: {
    basic: 0,
    standard: 149,
    premium: 399,
  },
};

export const COMPARE_ROWS: [string, boolean | string, boolean | string, boolean | string][] = [
  ["Attendance & notices", true, true, true],
  ["School event calendar", true, true, true],
  ["Grades & report cards", true, true, true],
  ["Fee payment status", true, true, true],
  ["Daily summary alerts", true, true, true],
  ["Attendance history", "7 days", "14 days", "6 months"],
  ["Attendance trends", false, true, true],
  ["Online fee payment & receipts", false, true, true],
  ["Performance analytics", false, true, true],
  ["Real-time push alerts", false, true, true],
  ["AI performance insights", false, false, true],
  ["Direct parent-teacher chat", false, false, true],
  ["Monthly PDF reports", false, false, true],
  ["Support", "Help centre", "24 hrs", "Same day"],
];
