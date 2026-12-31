// Run against a standalone build with bun --no-env-file e2e/dashboard-timing.mjs warm 3
// Use fallback instead of warm to simulate login without embedded metrics.
// Numbers include the configured fixture delays, not production network latency.
import assert from "node:assert/strict";
import { cpSync, existsSync } from "node:fs";
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";

const origin = "http://127.0.0.1:34675";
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

  const mode = process.argv[2] ?? "warm";
  const runs = Number(process.argv[3] ?? 3);
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const user = { id: "one", name: "First Admin", role: "admin", tenantId: "demo", tenantSlug: "demo" };
  const second = { ...user, id: "two", name: "Second Admin", tenantId: "other", tenantSlug: "other" };
  const results = [];
  for (let run = 0; run < runs; run++) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    page.setDefaultTimeout(12000);
    let settings = 0, dashboards = 0;
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route("**/*", async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin === origin) return route.continue();
      const isSecond = request.headers().authorization === "Bearer second";
      if (url.pathname.endsWith("/auth/login")) {
        await delay(80);
        return route.fulfill({json:{user, token:"first", refreshToken:"refresh",
          dashboardEntry: { maintenance: [], ...(mode === "warm" ? {dashboard:{totalStudents:713}} : {}) }}});
      }
      if (url.pathname.endsWith("/platform-settings")) {
        settings++;
        await delay(650);
        return route.fulfill({json:[]});
      }
      if (url.pathname.endsWith("/dashboard")) {
        dashboards++;
        await delay(450);
        return route.fulfill({json:{totalStudents:isSecond ? 814 : 713}});
      }
      if (url.pathname.includes("/tenants/resolve/")) {
        const id = url.pathname.split("/").pop();
        return route.fulfill({json:{id,slug:id,name:id,status:"active"}});
      }
      return route.fulfill({json:[]});
    });
    await page.goto(origin);
    await page.locator("#login-identifier").fill("test@example.org");
    await page.locator("#login-password").fill("fixture-password");
    await page.evaluate(() => document.addEventListener("submit", () => window.started = Date.now(), {once:true}));
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(origin + "/demo/dashboard");
    await page.waitForFunction(() => document.body.innerText.includes("713"));
    const login = await page.evaluate(() => Date.now()-window.started);
    const calls = {settings, dashboards};
    await page.evaluate(user => {
      const key = "schoolsaas_accounts:v1";
      const vault = JSON.parse(localStorage.getItem(key));
      vault.accounts.push({...vault.accounts[0],user,token:"second",refreshToken:"other-refresh"});
      localStorage.setItem(key,JSON.stringify(vault));
    },second);
    await page.getByLabel("Account menu, First Admin").first().click();
    await page.getByText("Switch account").first().click();
    const target = page.getByText("Second Admin").first();
    await target.waitFor();
    await page.evaluate(() => document.addEventListener("click", () => sessionStorage.setItem("switchTime", Date.now()), {once:true,capture:true}));
    await target.click();
    await page.waitForURL(origin + "/other/dashboard");
    await page.waitForFunction(() => document.body.innerText.includes("814"));
    const data = await page.evaluate(() => Date.now()-Number(sessionStorage.switchTime));
    await page.waitForFunction(() => !sessionStorage.getItem("schoolsaas_account_switch:v1"));
    const visible = await page.evaluate(() => Date.now()-Number(sessionStorage.switchTime));
    assert.deepEqual(errors,[]);
    assert.equal(await page.getByText("713",{exact:true}).count(),0);
    console.log({mode,login,calls,data,visible});
    results.push({login,data,visible});
    await page.close();
  }
  for (const key of ["login","data","visible"]) console.log(key,results.map(r=>r[key]).sort((a,b)=>a-b)[Math.floor(runs/2)]);
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const done = once(server, "exit");
    server.kill();
    await done;
  }
}
