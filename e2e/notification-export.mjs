import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";

const build = await Bun.build({
  entrypoints: ["e2e/notification-export.tsx"], target: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{ name: "fixtures", setup(b) {
    b.onResolve({filter: /^(@\/store\/use-app-store|@\/lib\/api|\.\/api)$/}, a => ({path:a.path, namespace:"local"}));
    b.onLoad({filter: /.*/, namespace:"local"}, () => ({loader:"js", contents:
      'export const apiFetch = fetch.bind(window); export const useAppStore = select => select({currentUser:{id:"u"}});'}));
  }}],
});
const id = crypto.randomUUID();
let counts = 0, polls = 0, expired = false;
const server = Bun.serve({
  hostname: "127.0.0.1", port: 0,
  fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/") return new Response('<div id="root"></div><script type="module" src="/app.js"></script>', {headers:{"Content-Type":"text/html"}});
    if (url.pathname === "/app.js") return new Response(build.outputs[0]);
    if (url.pathname.endsWith("/count")) { counts++; return Response.json({unread:1}); }
    if (url.pathname === "/api/notifications") return Response.json([{ id:"xlsx_"+id, type:"export",
      title:"Excel export ready", content:"Download", isRead:true, createdAt:new Date().toISOString() }]);
    if (url.searchParams.has("background")) return Response.json({jobId:id},{status:202});
    if (url.pathname.endsWith(id)) {
      if (expired) return new Response(null, {status:410});
      if (++polls === 1) return new Response(null, {status:202});
      return new Response("fixture",{headers:{"content-type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}});
    }
    return new Response(null,{status:404});
  }
});
let browser;
try {
  browser = await chromium.launch({channel: existsSync("/Applications/Google Chrome.app") ? "chrome" : undefined});
  const page = await browser.newPage({viewport:{width:390,height:820}});
  page.setDefaultTimeout(8000);
  page.on("pageerror", err => console.error(err.message));
  await page.goto(server.url.href);
  const bell = page.getByLabel("Notifications (1 unread)");
  await bell.waitFor();
  const initial = counts;
  await page.evaluate(() => { for (let i = 0; i < 100; i++) window.dispatchEvent(new Event("app:notifications-refresh")); });
  const download = page.waitForEvent("download");
  await page.getByText("Export", {exact:true}).click();
  assert.equal((await download).suggestedFilename(), "expenses.xlsx");
  assert.equal(counts - initial, 1);
  await bell.click();
  const second = page.waitForEvent("download");
  await page.getByText("Excel export ready").click();
  assert.equal((await second).suggestedFilename(), "export.xlsx");
  expired = true;
  await page.getByText("Excel export ready").click();
  await page.getByText(/Export unavailable/).waitFor();
  console.log("PASS 100 push events, one refresh, queued download, bell download and expiry");

  // Exercise the real mobile bell while the count, list and writes fail independently.
  let items = ["transient_1", "personal", "pn_2"].map(id => ({
    id, type: "notice", title: "Notice " + id, content: "Fixture", isRead: false,
    createdAt: new Date().toISOString(),
  }));
  let failure = "";
  await page.route("**/api/notifications**", route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (request.method() === "GET") {
      if (failure === "offline") return route.abort();
      if (!path.endsWith("/count")) return route.fulfill({ json: items });
      if (failure === "invalid") return route.fulfill({ json: { unread: null } });
      return route.fulfill({ json: { unread: items.filter(item => !item.isRead).length } });
    }
    if (failure === "write") return route.fulfill({ status: 500, json: { error: "Failed" } });
    if (failure === "offline") return route.abort();
    if (request.method() === "DELETE") items = items.filter(item => item.id.startsWith("pn_"));
    else for (const item of items) {
      if (path.endsWith("/read-all") || path.endsWith("/" + item.id + "/read")) item.isRead = true;
    }
    return route.fulfill({ json: { success: true } });
  });
  await page.reload();
  const badge = page.locator('button[aria-label^="Notifications"]');
  const expectCount = async count => {
    await page.locator(`button[aria-label="Notifications${count ? " (" + count + " unread)" : ""}"]`).waitFor();
    assert.equal(await badge.innerText(), count ? String(count) : "");
  };
  await expectCount(3);
  await badge.click();
  const personal = page.getByText("Notice personal", { exact: true });
  await personal.waitFor();
  failure = "write";
  for (const action of [personal, page.getByLabel("Dismiss notification").first(),
    page.getByTitle("Mark all as read"), page.getByTitle("Clear all notifications")]) {
    const response = page.waitForResponse(r => r.status() === 500);
    await action.click();
    await response;
    await page.waitForFunction(() => !document.querySelector('[title="Mark all as read"]')?.disabled);
    await expectCount(3);
    await personal.waitFor();
    await page.getByText("Notice transient_1", { exact: true }).waitFor();
  }
  const retry = page.getByText("Unread count may be out of date. Retrying…", { exact: true });
  failure = "offline";
  await page.getByTitle("Clear all notifications").click();
  await retry.waitFor();
  await expectCount(3);
  failure = "invalid";
  const invalid = page.waitForResponse(r => r.url().endsWith("/count"));
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await invalid;
  await expectCount(3);
  failure = "";
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await retry.waitFor({state:"hidden"});
  await personal.click();
  await expectCount(2);
  await page.getByTitle("Clear all notifications").click();
  await expectCount(1);
  await page.getByText("Notice pn_2", { exact: true }).waitFor();
  await page.getByTitle("Mark all as read").click();
  await expectCount(0);
  console.log("PASS failed writes, offline clear, invalid count, reconnect, read, clear and platform notices");
} finally {
  await browser?.close();
  server.stop(true);
}
