import type { FormEvent } from "react";

export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
export const fields = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return new FormData(e.currentTarget);
};
export const row =
  "flex flex-col sm:flex-row sm:flex-wrap gap-4 sm:items-end py-2 [&>label]:grid [&>label]:gap-2 [&>label]:text-sm [&>label]:font-medium [&>label]:min-w-0 [&>label]:flex-1 [&>label:has(input[type=checkbox])]:flex [&>label:has(input[type=checkbox])]:items-center [&_input[type=checkbox]]:accent-teal-600 [&>button]:rounded-full";
export const panel = "rounded-2xl border p-4 sm:p-5 space-y-3 bg-card shadow-2xs";
export type Send = (input: Record<string, unknown>) => void;
export const primary = "rounded-full bg-teal-600 text-white hover:bg-teal-700";
