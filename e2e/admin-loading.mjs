// Run with the local dev server on port 3000. All API traffic is mocked.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium } from "playwright";

const origin = process.argv[2] || "http://localhost:3000";
const browser = await chromium.launch({ channel: existsSync("/Applications/Google Chrome.app") ? "chrome" : undefined });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  page.setDefaultTimeout(45000);
  const errors = [];
  const calls = [];
  page.on("pageerror", error => { console.log(error.message.slice(0,120)); errors.push(error.message); });
  await page.route("**/*", async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === origin && url.pathname !== "/graphql-proxy" && !url.pathname.startsWith("/api/")) return route.continue();
    const path = url.pathname;
    calls.push(path);
    const second = req.headers().authorization === "Bearer second";
    if (path.endsWith("/platform-settings")) await new Promise(resolve => setTimeout(resolve, 500));
    let json = [];
    if (path.endsWith("/dashboard")) json = { totalStudents: second ? 814 : 713 };
    if (path.includes("/tenants/resolve/")) {
      const id = path.split("/").pop();
      json = { id, slug: id, name: id, status: "active" };
    }
    if (path.endsWith("/reports/fees")) json = {
      summary: { totalFees: 9876, collected: 6000, pending: 3876, recordCount: 2 },
      typeBreakdown: [], overdue: { total: 0, items: [] },
    };
    if (path.endsWith("/reports/academics")) json = { gradeDistribution: [], subjectAverages: [] };
    if (path.endsWith("/attendance")) json = { records: [] };
    return route.fulfill({ json });
  });
  await page.addInitScript(() => {
    if (!localStorage.school_token) {
      const accounts = ["demo", "other"].map((tenantId, i) => ({
        user: { id: i ? "two" : "one", name: i ? "Second Admin" : "First Admin", role: "admin", tenantId, tenantSlug: tenantId },
        token: i ? "second" : "first", refreshToken: "refresh", addedAt: Date.now(),
      }));
      localStorage.school_token = "first";
      document.cookie = "school_token=first; path=/";
      localStorage["schoolsaas_user:v1"] = JSON.stringify(accounts[0].user);
      localStorage.schoolsaas_tenant_id = localStorage.schoolsaas_tenant_slug = "demo";
      localStorage.schoolsaas_profile_cache_time = Date.now();
      localStorage["schoolsaas_accounts:v1"] = JSON.stringify({ activeUserId: "one", accounts });
    }
    if (!sessionStorage.getItem("schoolsaas_account_switch:v1")) return;
    window.framesSeen = new Set();
    function observe() {
      if (!sessionStorage.getItem("schoolsaas_account_switch:v1")) return;
      if (document.body && document.body.offsetHeight) {
        const visible = [...document.querySelectorAll('[role=status][aria-busy]')].filter(el => el.offsetWidth);
        const overlay = visible.find(el => el.querySelector("h2"));
        if (getComputedStyle(document.body, "::before").content.includes("Switching")) window.framesSeen.add("extra");
        if (overlay) {
          const field = overlay.querySelector(".switch-name");
          const name = field ? getComputedStyle(field, "::before").content : overlay.querySelector("h2").textContent;
          if (!name.includes("Second Admin") || visible.length !== 1) window.framesSeen.add("wrong overlay");
          window.framesSeen.add(field ? "boot" : "live");
        } else if (document.querySelector(".animate-pulse")) window.framesSeen.add("flash");
      }
      requestAnimationFrame(observe);
    }
    requestAnimationFrame(observe);
  });
  await page.goto(origin + "/demo/dashboard");
  await page.getByText("713", { exact: true }).first().waitFor();
  await page.getByLabel("Account menu, First Admin").first().click();
  await page.getByText("Switch account").first().click();
  await page.getByText("Second Admin").first().click();

  await page.waitForURL(origin + "/other/dashboard");
  await page.getByText("814", { exact: true }).first().waitFor();
  await page.waitForFunction(() => !sessionStorage.getItem("schoolsaas_account_switch:v1"));
  const frames = await page.evaluate(() => Array.from(window.framesSeen));
  console.log("Switch frames", frames);
  assert.ok(frames.includes("live") && frames.every(f => ["boot", "live"].includes(f)));
  assert.equal(await page.getByText("713", { exact: true }).count(), 0);
  await page.goto(origin + "/other/reports");
  const tab = name => page.getByRole("tab", { name }).click();
  await tab("Finances");
  await page.getByText(/9,876/).first().waitFor();
  await Promise.all([
    page.waitForResponse(r => r.url().includes("/reports/academics")),
    tab("Academic"),
  ]);
  await tab("Finances");
  await page.getByText(/9,876/).first().waitFor();
  assert.equal(calls.filter(p => p.endsWith("/reports/fees")).length, 1);
  await tab("Academic");
  await tab("Attendance");
  assert.equal(calls.filter(p => p.endsWith("/reports/academics")).length, 1);
  assert.equal(calls.filter(p => p.endsWith("/classes")).length, 1);
  assert.deepEqual(errors, []);
  console.log("Mobile switch and fee report reuse passed");
} finally {
  await browser.close();
}
