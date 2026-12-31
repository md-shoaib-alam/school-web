// Build frontend first. From server run CHECK_ATTENDANCE_WEB=1 bun src/modules/attendance/routes/period-attendance.check.ts.
import assert from "node:assert/strict";
import { cpSync, existsSync } from "node:fs";
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { resolve } from "node:path";

export async function checkAttendanceWeb({ dispatch, date, day, tenantId, classId, studentIds }) {
  const root = resolve(import.meta.dir, "..");
  const origin = "http://127.0.0.1:34672";
  for (const dir of [".next/static", "public"]) {
    cpSync(resolve(root, dir), resolve(root, ".next/standalone", dir), { recursive: true });
  }
  const server = spawn("node", [".next/standalone/server.js"], {
    cwd: root, env: { PATH: process.env.PATH, HOSTNAME: "127.0.0.1", PORT: new URL(origin).port },
  });
  let browser, page;
  try {
    for await (const chunk of server.stdout) {
      if (chunk.toString().includes("Ready")) break;
    }
    assert.equal(server.exitCode, null);
    browser = await chromium.launch({ channel: existsSync("/Applications/Google Chrome.app") ? "chrome" : undefined });
    const pageErrors = [];
    let failSettings = true;
    let legacyOnly = false;
    const open = async (role, width) => {
      const page = await browser.newPage({ viewport: { width, height: 920 }, timezoneId: "Asia/Kolkata", serviceWorkers: "block" });
      page.setDefaultTimeout(8000);
      page.on("pageerror", err => pageErrors.push(err.message));
      await page.context().addCookies([{ name: "school_token", value: "fixture", url: origin }]);
      await page.addInitScript(({ role, tenantId }) => {
        localStorage.setItem("school_token", "fixture");
        localStorage.setItem("schoolsaas_user:v1", JSON.stringify({ id: role, name: "QA User", role, tenantId, tenantSlug: "demo", tenantName: "Demo" }));
        localStorage.setItem("schoolsaas_profile_cache_time", String(Date.now()));
        localStorage.setItem("schoolsaas_tenant_id", tenantId);
        localStorage.setItem("schoolsaas_tenant_slug", "demo");
      }, { role, tenantId });
      await page.route("**/*", async route => {
        const req = route.request();
        const url = new URL(req.url());
        if (url.origin === origin) return route.continue();
        const path = url.pathname.replace(/^\/api(?:\/v1)?/, "");
        if (legacyOnly && path === "/attendance/settings") return route.fulfill({ status: 404, json: {} });
        if (failSettings && path === "/attendance/settings") return route.fulfill({ status: 503, json: {} });
        if (/^\/(period-attendance|attendance|classes\/teaching)(\/|$)/.test(path)) {
          const res = await dispatch(role, path + url.search, req.method(), req.postData());
          return route.fulfill({ status: res.status, contentType: "application/json", body: await res.text() });
        }
        const fixtures = {
          "/tenants/resolve/demo": { id: tenantId, name: "Demo", slug: "demo", status: "active", plan: "premium" },
          "/tenant-settings": { workingDays: [day] },
          "/classes": [{ id: classId, name: "QA", section: "A", studentCount: 2 }],
          "/students": { items: studentIds.map((id, i) => ({ id, name: "Student " + i, rollNumber: String(i + 1) })) },
          "/graphql": { data: { academicYears: [] } },
        };
        return route.fulfill({ json: fixtures[path] ?? [] });
      });
      return page;
    };
    page = await open("admin", 1440);
    const settingsUrl = origin + "/demo/school-settings";
    const classUrl = origin + "/demo/attendance?classId=" + classId + "&date=" + date;
    const selectMode = async name => page.getByRole("radio", { name }).check();
    const save = async (pattern, path) => {
      const response = page.waitForResponse(r => new URL(r.url()).pathname.endsWith(path) && ["POST", "PUT"].includes(r.request().method()));
      await page.getByRole("button", { name: pattern }).click();
      const res = await response;
      assert.equal(res.status(), 200, await res.text());
      return res.request().postDataJSON();
    };
    await page.goto(settingsUrl);
    await page.getByText(/could not load attendance settings/i).waitFor();
    failSettings = false;
    await page.getByRole("button", { name: "Try again" }).click();
    await selectMode(/Once daily/);
    assert.equal((await save(/Save attendance settings/, "/attendance/settings")).mode, "daily");
    await page.goto(classUrl);
    await page.getByText("Student 0").first().waitFor({ state: "attached" });
    await page.getByRole("button", { name: /Mark all present/i }).click();
    assert.equal((await save(/Save 2 changes/, "/attendance")).records.length, 2);
    console.log("PASS website retry, daily mode and class save");
    const month = new Date(date + "T00:00:00Z");
    month.setUTCDate(1);
    month.setUTCMonth(month.getUTCMonth() - 2);
    const registerUrl = origin + "/demo/attendance?view=register&classSlug=qa-class-a&month=" + month.toISOString().slice(0, 7);
    await page.goto(registerUrl);
    const options = page.locator('button[title^="Options for "]');
    await options.first().waitFor();
    for (let i = 0; i < 2; i++) {
      await options.nth(i).click();
      await page.getByRole("button", { name: /Mark all Present/i }).click();
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: /Mark all Present/i }).waitFor({ state: "hidden" });
    }
    const batch = await save(/Save all/i, "/attendance");
    assert.equal(batch.days.length, 2);
    assert.equal(batch.days[0].records.length, 2);
    assert.notEqual(batch.days[0].date, batch.days[1].date);
    console.log("PASS website atomic multi-day register save");
    const admin = page;
    legacyOnly = true;
    page = await open("teacher", 390);
    await page.clock.setFixedTime(new Date(date + "T10:00:00+05:30"));
    await page.goto(origin + "/demo/take-attendance");
    await page.getByRole("button", { name: /QA Class/ }).click();
    assert.equal(await page.getByLabel("Attendance period").count(), 0);
    await page.getByRole("button", { name: /Review/ }).click();
    await page.getByText("Student 0").first().waitFor({ state: "attached" });
    await page.getByTitle("Late").first().click();
    const dailyEdit = await save(/Save 1 change/, "/attendance");
    assert.deepEqual(dailyEdit.records, [{ studentId: studentIds[0], status: "late" }]);
    console.log("PASS mobile teacher daily correction and legacy settings fallback");
    await page.close();
    legacyOnly = false;
    page = admin;
    await page.goto(settingsUrl);
    await selectMode(/By timetable/);
    assert.equal(await page.getByLabel("Periods per day").count(), 0);
    assert.equal(await page.getByRole("link", { name: "View timetable" }).getAttribute("href"), "/demo/timetable");
    await page.locator("#attendance-teacher-class-scope").click();
    await page.getByRole("option", { name: "Any class in this school" }).click();
    assert.deepEqual(await save(/Save attendance settings/, "/attendance/settings"), { mode: "period", teacherClassScope: "all", presentPercent: 75, halfDayPercent: 50 });
    await page.reload();
    assert.ok(await page.getByRole("radio", { name: /By timetable/ }).isChecked());
    await page.goto(classUrl);
    await page.getByRole("button", { name: /Period 2.*QA Math/ }).click();
    assert.equal(await page.getByRole("region", { name: "Class timetable" }).getByRole("button").count(), 3);
    await page.getByText("Student 0").first().waitFor({ state: "attached" });
    assert.equal(await page.getByTitle("Late").count(), 0);
    await page.getByRole("button", { name: /Mark all absent/i }).click();
    assert.equal((await save(/Save 2 changes/, "/period-attendance")).periodNumber, 2);
    await page.getByText("2 marked").first().waitFor();
    await page.goto(registerUrl);
    await page.getByRole("region", { name: "Period attendance register" }).waitFor();
    assert.equal(await page.locator('button[title^="Options for "]').count(), 0);
    console.log("PASS website timetable settings, read-only register, persistence and admin lesson save");
    await page.close();
    page = await open("teacher", 390);
    await page.goto(origin + "/demo/take-attendance");
    const empty = page.getByRole("button", { name: /Empty class/ });
    await empty.waitFor();
    assert.ok(await empty.isDisabled());
    await page.getByRole("button", { name: /Short day.*1 lesson/ }).click();
    await page.getByRole("button", { name: "View lessons", exact: true }).click();
    await page.getByRole("button", { name: /Period 1.*Short English/ }).waitFor();
    assert.equal(await page.getByRole("region", { name: "Class timetable" }).getByRole("button").count(), 1);
    await page.getByRole("button", { name: "Back", exact: true }).click();
    await page.getByRole("button", { name: /QA Class.*3 lessons/ }).click();
    await page.getByRole("button", { name: "View lessons", exact: true }).click();
    await page.getByRole("button", { name: /Period 3.*QA Math/ }).click();
    await page.getByText("Student 0").first().waitFor({ state: "attached" });
    await page.getByRole("button", { name: /Mark all present/i }).click();
    assert.equal((await save(/Save 2 changes/, "/period-attendance")).periodNumber, 3);
    assert.deepEqual(pageErrors, []);
    console.log("PASS mobile teacher period picker and save");
  } catch (error) {
    console.error((await page?.locator("body").innerText())?.slice(-720));
    throw error;
  } finally {
    await browser?.close();
    if (server.exitCode === null) {
      const done = once(server, "exit");
      server.kill();
      await done;
    }
  }
}
