import { expect, test } from "bun:test";
import { readTab, tabHref } from "./use-url-tab";

test("tabs preserve school, record, repeated filters and hash", () => {
  const url = "https://example.test/greenwood/teachers?id=12&year=1&year=2#profile";
  const changed = tabHref(url, "documents", "overview");
  expect(changed).toBe("/greenwood/teachers?id=12&year=1&year=2&tab=documents#profile");
  expect(tabHref(new URL(changed, url).href, "overview", "overview")).toBe(
    "/greenwood/teachers?id=12&year=1&year=2#profile",
  );
});

test("invalid links fall back and old status keys remain readable", () => {
  const choices = ["all", "in_progress"] as const;
  for (const value of ["in_progress", "in-progress"]) expect(readTab(value, "all", choices)).toBe("in_progress");
  expect(readTab("settings", "all", choices)).toBe("all");
  expect(tabHref("https://example.test/tickets", "in_progress", "all")).toBe("/tickets?tab=in-progress");
});

test("secondary navigation keeps the main tab selected", () => {
  expect(tabHref("https://example.test/timetable?tab=day", "monday", "today", "day"))
    .toBe("/timetable?tab=day&day=monday");
});
