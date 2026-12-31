// Run after bun run build with bun --no-env-file e2e/session-entry.mjs.
import assert from "node:assert/strict";
import { cpSync, existsSync } from "node:fs";
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";

const origin = "http://127.0.0.1:34671";
cpSync(".next/static", ".next/standalone/.next/static", { recursive: true });
cpSync("public", ".next/standalone/public", { recursive: true });
const server = spawn("node", [".next/standalone/server.js"], {
  env: { ...process.env, HOSTNAME: "127.0.0.1", PORT: new URL(origin).port },
});
let browser;
try {
  server.stderr.pipe(process.stderr);
  for await (const chunk of server.stdout) {
    if (chunk.toString().includes("Ready")) break;
  }
  assert.equal(server.exitCode, null);
  browser = await chromium.launch({ channel: existsSync("/Applications/Google Chrome.app") ? "chrome" : undefined });
  const guest = await (await fetch(origin)).text();
  assert.ok(guest.includes("login-identifier"));
  for (const scenario of ["guest", "returning", "cached-guest", "cookie-only"]) {
    const page = await browser.newPage({
      viewport: scenario === "cached-guest" ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    });
    const returning = scenario === "returning" || scenario === "cached-guest";
    if (scenario !== "guest") {
      await page.context().addCookies([{ name: "school_token", value: "fixture", url: origin }]);
    }
    await page.addInitScript((signedIn) => {
      if (signedIn) {
        localStorage.setItem("school_token", "fixture");
        localStorage.setItem("schoolsaas_user:v1", JSON.stringify({
          id: "fixture", name: "Test User", role: "admin", tenantSlug: "demo", tenantId: "demo",
        }));
      }
      window.loginVisible = false;
      function checkFrame() {
        if (Array.from(document.querySelectorAll("#login-identifier")).some(input => input.getClientRects().length)) window.loginVisible = true;
        requestAnimationFrame(checkFrame);
      }
      requestAnimationFrame(checkFrame);
    }, returning);
    let checks = 0;
    await page.route("**/*", async route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin !== origin) {
        if (url.pathname.endsWith("/platform-settings")) {
          checks++;
          return route.fulfill({ json: [{ key: "maintenance_mode", value: "true" }, { key: "maintenance_message", value: "Fixture maintenance" }] });
        }
        return route.fulfill({ json: [] });
      }
      if (scenario === "cached-guest" && req.isNavigationRequest() && url.pathname === "/") {
        return route.fulfill({ contentType: "text/html", body: guest });
      }
      if (req.resourceType() === "script") await new Promise(resolve => setTimeout(resolve, 250));
      return route.continue();
    });
    page.setDefaultTimeout(10000);
    await page.goto(origin);
    if (returning) {
      await page.waitForURL(origin + "/demo/dashboard");
      await page.getByText("Fixture maintenance").first().waitFor();
      assert.equal(await page.evaluate(() => window.loginVisible), false);
      assert.equal(checks, 1);
    } else {
      await page.locator("#login-identifier:visible").first().waitFor();
      assert.equal(checks, 0);
    }
    console.log("PASS", scenario);
    await page.close();
  }
  for (const scenario of ["mobile", "stalled-settings", "maintenance", "stalled-dashboard"]) {
    const page = await browser.newPage({
      viewport: { width: scenario === "mobile" ? 320 : 390, height: 740 },
      isMobile: true, hasTouch: true,
    });
    const user = { id: "test-admin", name: "Test Admin", role: "admin", tenantSlug: "demo", tenantId: "demo" };
    let documents = 0, checks = 0, dashboards = 0, settingsDone = false;
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents++;
      if (url.origin === origin) return route.continue();
      if (url.pathname.endsWith("/auth/login")) {
        return route.fulfill({ json: { user, token: "fixture", refreshToken: "refresh" } });
      }
      if (url.pathname.endsWith("/platform-settings")) {
        checks++;
        if (scenario === "stalled-settings") return;
        await new Promise(resolve => setTimeout(resolve, 650));
        settingsDone = true;
        return route.fulfill({ json: scenario === "maintenance" ? [
          { key: "maintenance_mode", value: "true" },
          { key: "maintenance_message", value: "Fixture maintenance" },
        ] : [] });
      }
      if (url.pathname.endsWith("/dashboard")) {
        dashboards++;
        if (dashboards === 1) assert.equal(settingsDone, false);
        if (scenario === "stalled-dashboard" && dashboards === 1) return;
        return route.fulfill({ json: { totalStudents: 713 } });
      }
      if (url.pathname.endsWith("/tenants/resolve/demo")) {
        return route.fulfill({ json: { id: "demo", slug: "demo", name: "Demo", status: "active" } });
      }
      return route.fulfill({ json: [] });
    });
    await page.goto(origin);
    await page.locator("#login-identifier").fill("test@example.org");
    await page.locator("#login-password").fill("fixture-password");
    const start = Date.now();
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(origin + "/demo/dashboard", { timeout: 5000 });
    const target = scenario === "maintenance" ? "Fixture maintenance" : "713";
    await page.getByText(target, { exact: true }).first().waitFor({
      timeout: scenario === "stalled-dashboard" ? 16000 : 7500,
    });
    assert.equal(documents, 1);
    assert.equal(checks, 1);
    assert.equal(dashboards, scenario === "stalled-dashboard" ? 2 : 1);
    assert.deepEqual(errors, []);
    console.log("PASS", scenario, Date.now() - start, "ms");
    await page.close();
  }
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const done = once(server, "exit");
    server.kill();
    await done;
  }
}
