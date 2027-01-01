import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
const mocks = {
  "next/link": 'export default "a";',
  "@/store/use-app-store":
    'const user={currentTenantName:"Example School", currentTenantId:"t",currentUser:{id:"admin",role:"admin"}}; export const useAppStore=(pick)=>pick?pick(user):user',
  "@/lib/api": 'export const API_BASE="",api={},apiFetch=fetch,logoutWithElysia=()=>{};',
  "next/navigation": `
 import {useSyncExternalStore} from 'react';
 const push=history.pushState.bind(history);
 history.pushState=(...args)=>{push(...args);dispatchEvent(new Event("popstate"))};
 function subscribe(fn){addEventListener("popstate",fn);return ()=>removeEventListener("popstate",fn)}
 export function useSearchParams(){return new URLSearchParams(useSyncExternalStore(subscribe,()=>location.search))}
 export const usePathname=()=>location.pathname;
 export const useParams=()=>({slug:"greenwood",screen:"attendance"});
 export const useRouter=()=>({});
 `,
};
const build = await Bun.build({
  entrypoints: ["e2e/period-register.tsx"],
  target: "browser",
  mainFields: ["browser", "module", "main"],
  define: { "process.env": "{}", "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "school",
      setup(b) {
        b.onResolve({ filter: /^exceljs$/ }, () => ({
          path: import.meta.resolveSync("exceljs/dist/exceljs.min.js").replace("file://", ""),
        }));
        b.onResolve({ filter: /.*/ }, (a) => (mocks[a.path] ? { path: a.path, namespace: "fixture" } : undefined));
        b.onLoad({ filter: /.*/, namespace: "fixture" }, (a) => ({ loader: "js", contents: mocks[a.path] }));
      },
    },
  ],
});
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import ExcelJS from "exceljs";
import { generatePdfFromHtml, closePdfBrowser } from "../../server/src/lib/pdf/playwright-pdf";
const from = process.cwd() + "/src/app/globals.css";
const { css } = await postcss([tailwind({ optimize: true })]).process(await Bun.file(from).text(), { from });
const cls = { id: "7", slug: "7-a", name: "7", section: "A" };
const students = Array.from({ length: 18 }, (_, i) => ({
  id: String(i),
  name: i ? "Student " + i : "Riya",
  rollNumber: i + 1,
  admissionNo: "ADM" + (100 + i),
}));
const periodDays = Array.from({ length: 15 }, (_, i) => ({
  date: "2026-04-" + String(i + 1).padStart(2, "0"),
  marked: true,
  lessons: (i === 0 ? ["Math", "Art", "Math"] : i === 1 ? ["Math", "Art"] : ["Art"]).map((subjectName, j) => ({
    subjectName,
    periodNumber: j + 1,
    timetableId: "slot-" + (j + 1),
    lessonVersion: "version-" + (j + 1),
    teacherName: "Teacher",
  })),
  entries: {
    0: {
      statuses: i === 0 ? ["late", "present", "absent"] : i === 1 ? ["present", null] : ["present"],
    },
    1: { approvedLeave: true, statuses: [] },
  },
}));
let html, days, failSave;
const saves = [];
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (path === "/api/attendance/settings") {
      return Response.json(
        req.method === "PUT"
          ? await req.json()
          : {
              mode: "daily",
              teacherClassScope: "assigned",
            },
      );
    }
    if (path === "/api/period-attendance" && req.method === "POST") {
      const save = await req.json();
      if (failSave) {
        failSave = false;
        return Response.json({ error: "Try saving again" }, { status: 503 });
      }
      saves.push(save);
      for (const save of saves.at(-1).lessons) {
        const day = days.find((d) => d.date === save.date);
        for (const { studentId, status } of save.records) {
          const entry = (day.entries[studentId] ??= { statuses: [] });
          entry.statuses[save.periodNumber - 1] = status;
        }
      }
      return Response.json({ success: true });
    }
    if (path === "/api/attendance/register") {
      const periodMode = !req.headers.get("referer")?.includes("/daily");
      return Response.json({
        periodMode,
        classes: [cls],
        selectedClass: cls,
        students,
        records: [{ studentId: "0", date: "2026-04-16", status: "present" }],
        periodDates: periodMode ? periodDays.map((d) => d.date) : [],
        periodDays: periodMode ? days : [],
        offDates: [],
        summaryCounts: {},
      });
    }
    if (path === "/api/attendance/pdf") {
      const options = await req.json();
      html = options.html;
      return new Response(await generatePdfFromHtml(options), { headers: { "Content-Type": "application/pdf" } });
    }
    if (path === "/app.js") return new Response(build.outputs[0]);
    if (path === "/default-school-logo.png") return new Response(Bun.file("public/default-school-logo.png"));
    return new Response(
      '<meta name="viewport" content="width=device-width"><style>' +
        css +
        'body{padding:10px}</style><div id="root"></div><script type="module" src="/app.js"></script>',
      { headers: { "Content-Type": "text/html" } },
    );
  },
});
let browser;
try {
  browser = await chromium.launch({
    channel: existsSync("/Applications/Google Chrome.app") ? "chrome" : undefined,
  });
  for (const width of [320, 1280]) {
    days = structuredClone(periodDays);
    saves.length = 0;
    failSave = true;
    const page = await browser.newPage({
      viewport: { width, height: 740 },
      hasTouch: true,
      acceptDownloads: true,
    });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.stack);
    });
    const button = (name) => page.getByRole("button", { name: new RegExp("^" + name + "$", "i") });
    const fits = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.goto(server.url.origin + "/period");
    if (width === 320) await page.locator("html").evaluate((el) => el.classList.add("dark"));
    const grid = page.getByRole("region", { name: "Monthly register" });
    await grid.waitFor();
    await fits();
    await grid.evaluate((el) => {
      el.scrollLeft = 500;
      el.scrollTop = 200;
    });
    assert(
      await grid.evaluate(
        (el) =>
          Math.abs(el.querySelector("tbody th").getBoundingClientRect().left - el.getBoundingClientRect().left) <
            3 &&
          Math.abs(el.querySelector("thead").getBoundingClientRect().top - el.getBoundingClientRect().top) < 3,
      ),
    );
    await grid.evaluate((el) => {
      el.scrollLeft = 0;
      el.scrollTop = 0;
    });
    const download = async (name) => {
      if (width === 320) await button("Export options").click();
      const target =
        width === 320
          ? page.getByRole("menuitem", { name: new RegExp(name) })
          : button("Download Period Register " + name);
      const [file] = await Promise.all([page.waitForEvent("download", { timeout: 20000 }), target.click()]);
      const data = await Bun.file(await file.path()).arrayBuffer();
      if (name === "PDF") {
        assert.equal(Buffer.from(data).toString("ascii", 0, 5), "%PDF-");
        assert.match(html, /Example School.*2026-27/);
        return html;
      }
      const book = new ExcelJS.Workbook();
      await book.xlsx.load(data);
      return book;
    };
    const subject = page.getByLabel("Subject", { exact: true });
    const choose = async (label, name) => {
      await page.getByLabel(label, { exact: true }).click();
      await page.getByRole("option", { name, exact: true }).click();
      await grid.waitFor();
    };
    assert.match(await subject.innerText(), /Art/);
    await subject.click();
    assert.deepEqual(await page.getByRole("option").allTextContents(), ["Art", "Math"]);
    await page.keyboard.press("Escape");
    await grid.waitFor();
    if (width === 1280) {
      assert.match(await download("PDF"), /P2 Art/);
      assert.equal((await download("Excel")).worksheets.length, 3);
    }
    await choose("Subject", "Math");
    const row = grid.locator("tbody tr").first();
    assert.deepEqual(await row.locator("td").allTextContents(), ["66.7%", "1/2", "P"]);
    await row.getByRole("button").first().tap();
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    assert.equal(await dialog.locator("li").count(), 2);
    assert.doesNotMatch(await dialog.innerText(), /Art|Full day|75%/);
    await fits();
    await page.keyboard.press("Escape");
    await grid.waitFor();
    await page.getByLabel("Search students").fill("ADM100");
    assert.equal(await grid.locator("tbody tr").count(), 1);
    const pdf = await download("PDF");
    assert.match(pdf, /Subject: Math/);
    assert.match(pdf, /P1: L\nP3: A/);
    assert.doesNotMatch(pdf, /Art|Student 1/);
    const book = await download("Excel");
    assert.equal(book.getWorksheet("Lessons").rowCount, 6);
    assert.equal(book.getWorksheet("Lessons").getCell("E4").value, "Math");
    await button("Summary").click();
    await page.getByText("Math attendance · 66.7%").waitFor();
    assert.doesNotMatch(await page.locator("figure").innerText(), /Art/);
    assert.equal(book.getWorksheet("Lessons").columnCount, 8);
    assert.deepEqual(await row.locator("td").allTextContents(), ["66.7%", "3", "1", "1", "1", "0", "0"]);
    await fits();
    assert.equal((await download("Excel")).worksheets.length, 1);
    assert.doesNotMatch(await download("PDF"), /Periods by date/);
    await button("Register").click();
    await choose("Period", "Period 3");
    assert.deepEqual(await row.locator("td").allTextContents(), ["0%", "A"]);
    await row.getByRole("button").first().tap();
    await button("Edit period 3").click();
    await button("Present").tap();
    await button("Apply 1 change").click();
    await dialog.waitFor({ state: "hidden" });
    await grid.waitFor();
    assert.equal(saves.length, 0);
    assert(await subject.isDisabled());
    assert.deepEqual(await row.locator("td").allTextContents(), ["100%", "P"]);
    await page.getByLabel("Search students").fill("");
    await choose("Period", "All periods");
    await button("Mark periods on 2026-04-01").tap();
    await page.getByRole("menuitem", { name: "Mark P1" }).click();
    await button("Mark all Present").tap();
    await dialog
      .getByRole("group", { name: "Student 2", exact: true })
      .getByRole("button", { name: "Absent" })
      .tap();
    assert.equal(
      await dialog.getByRole("group", { name: "Student 1", exact: true }).getByRole("button").count(),
      0,
    );
    assert(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth));
    await button("Apply 17 changes").click();
    await dialog.waitFor({ state: "hidden" });
    await button("Mark Math period 1 on 2026-04-02").tap();
    await button("Mark all Late").tap();
    await button("Apply 17 changes").click();
    await dialog.waitFor({ state: "hidden" });
    await fits();
    assert.equal(saves.length, 0);
    await button("Save all").tap();
    await page.getByText("Try saving again").waitFor();
    await button("Save all").tap();
    await button("Save all").waitFor({ state: "hidden" });
    assert.equal(saves.length, 1);
    assert.equal(saves[0].subject, "Math");
    assert.deepEqual(
      saves[0].lessons.map((l) => [l.date, l.periodNumber]),
      [
        ["2026-04-01", 3],
        ["2026-04-01", 1],
        ["2026-04-02", 1],
      ],
    );
    assert.equal(days[1].entries[0].statuses[0], "late");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(saves[0].lessons[1].periodNumber, 1);
    assert.equal(saves[0].lessons[1].records.length, 17);
    assert(!saves[0].lessons[1].records.some((r) => r.studentId === "1"));
    assert.equal(saves[0].lessons[1].records.find((r) => r.studentId === "2").status, "absent");
    assert.deepEqual(days[0].entries[0].statuses, ["present", "present", "present"]);
    await page.getByLabel("Search students").fill("ADM100");
    await choose("Period", "Period 3");
    await choose("Subject", "Art");
    const period = page.getByLabel("Period", { exact: true });
    assert.match(await period.innerText(), /All periods/);
    await period.click();
    assert.equal(await page.getByRole("option", { name: "Period 3" }).count(), 0);
    await page.keyboard.press("Escape");
    await grid.waitFor();
    await button("Summary").click();
    await page.getByText("Art attendance · 100%").waitFor();
    await page.goto(server.url.origin + "/daily");
    await page.getByText("Riya", { exact: true }).first().waitFor();
    assert.equal(await page.getByLabel("Subject", { exact: true }).count(), 0);
    await page.goto(server.url.origin + "/settings");
    await page.getByText("By timetable").click();
    await page.getByText("View timetable").waitFor();
    assert.equal(await page.locator('input[type="number"]').count(), 0);
    assert.doesNotMatch(await page.locator("body").innerText(), /75%|Half day/);
    await fits();
    const [save] = await Promise.all([
      page.waitForRequest((req) => req.method() === "PUT"),
      button("Save attendance settings").click(),
    ]);
    assert.deepEqual(save.postDataJSON(), { mode: "period", teacherClassScope: "assigned" });
    assert.deepEqual(errors, []);
    await page.close();
    console.log("PASS", width, "daily, period, subject, summary, downloads, layout and settings");
  }
} finally {
  await browser?.close();
  await closePdfBrowser();
  server.stop(true);
}
