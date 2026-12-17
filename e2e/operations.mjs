import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";

import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";

const { css } = await postcss([tailwind()]).process(
  '@import "tailwindcss" source(none); @source "./src/features/fees/parent/fees";',
  { from: process.cwd() + "/operations.css" },
);
const build = await Bun.build({
  entrypoints: ["e2e/operations.tsx"],
  target: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "test-school",
      setup(b) {
        b.onResolve({ filter: /^@\/(store\/use-app-store|lib\/api)$/ }, (a) => ({
          path: a.path,
          namespace: "local",
        }));
        b.onLoad({ filter: /.*/, namespace: "local" }, (a) => ({
          loader: "js",
          contents: a.path.endsWith("api")
            ? `
    export const API_BASE="/api";
    export const apiFetch=(_,init)=>{
      const {feeId,receiptNumber}=JSON.parse(init.body);
      const kind=receiptNumber==="R1" ? "receipts" : feeId==="due" ? "invoices" : "invalid";
      return Promise.resolve(Response.json({pdfPath:"/public/"+kind+"/doc/pdf",token:"a".repeat(64)+"."+"b".repeat(43),reference:"R1",issued:"2026-01-01"}));};
    export const api={get:(path,o)=>fetch(path+"?"+new URLSearchParams(o?.params)).then(r=>r.json()),
     post:(path,data)=>fetch(path,{method:"POST",body:JSON.stringify(data)}).then(r=>r.json())}
   `
            : `export const useAppStore=()=>({currentUser:{id:"admin",role:location.search ? "parent" : "admin"},currentTenantId:"t"})`,
        }));
      },
    },
  ],
});
const events = [];
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/")
      return new Response((url.search ? "<style>" + css + "</style>" : "") + '<div id="root"></div><script src="/app.js"></script>', {
        headers: { "content-type": "text/html" },
      });
    if (url.pathname === "/api/public/invoices/doc/pdf" || url.pathname === "/api/public/receipts/doc/pdf") return new Response("%PDF-fixture",{headers:{"Content-Type":"application/pdf"}});
    if (url.pathname === "/app.js") return new Response(build.outputs[0]);
    if (req.method === "POST") {
      events.push(await req.json());
      return Response.json({ success: true });
    }
    if (url.pathname === "/family-transport")
      return Response.json([{ id: "ride", name: "Pupil", route: "East Route", vehicle: "Bus 11",
        last: "boarded", position: { lat: 12, lng: 77, time: Date.now() } }]);
    if (url.pathname === "/family-billing")
      return Response.json({
        school: "Fixture",
        canDownloadPdf: !req.headers.get("referer")?.includes("?basic"),
        rides: [],
        mode: "upi",
        items: [{ id: "due", balance: 25, url: "upi://pay?am=25" }],
        receipts: [{ number: "R1", amount: 25, date: "2026-01-01", method: "cash", status: "completed" }],
      });
    switch (url.searchParams.get("view")) {
      case "cash":
        return Response.json({ gross: 100, returned: 25, expected: 75, counts: [], requests: [
          {number:"R2",amount:20,method:"cash",request:{id:"other",reason:"Correction",status:"pending",requestedBy:"another"}},
          {number:"R3",amount:35,method:"upi",request:{id:"own",reason:"Duplicate",status:"pending",requestedBy:"admin"}}
        ] });
      case "transport":
        return Response.json({
          billing: { dueDate: "2026-01-05", count: 1, gross: 100, ready: false, missing: [] },
          rides: [],
        });
      default:
        return Response.json({
          settings: events.filter(e=>e.kind==="settings").at(-1) ?? { mode: "offline", whatsapp: true },
          gateway:{connected:true,mode:"test",recent:[]},
          notices: [],
          school: "Fixture",
        canDownloadPdf: !req.headers.get("referer")?.includes("?basic"),
          items: [{ id: "fee", name: "Student", balance: 50, type: "Tuition", due: "2026-01-01" }],
        });
    }
  },
});
let browser;
try {
  browser = await chromium.launch({
    channel: existsSync("/Applications/Google Chrome.app") ? "chrome" : undefined,
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  page.setDefaultTimeout(7000);
  page.on("pageerror", (e) => console.error(e.message));
  await page.goto(server.url.href);
  await page.getByText("Monthly billing schedule", { exact: true }).waitFor();
  await page.getByText("Passengers and ride updates", { exact: true }).waitFor();
  const click = (name) => page.getByRole("button", { name }).click();
  await page.getByLabel("School payment option").selectOption("upi");
  await page.getByLabel("School UPI ID").fill("fixture@bank");
  assert.ok(
    (await page.getByText("Review WhatsApp reminder").getAttribute("href")).startsWith("https://wa.me/"),
  );
  await Promise.all([
    page.waitForResponse(res=>res.url().includes("/school-operations?view=collection") && res.request().method()==="GET"),
    click("Save school settings")
  ]);
  await page.getByLabel("School payment option").selectOption("razorpay");
  await Promise.all([
    page.waitForResponse(res=>res.url().includes("/school-operations?view=collection") && res.request().method()==="GET"),
    click("Save school settings")
  ]);
  await page.getByLabel("Expires").fill("2030-05-01");
  await click("Create Razorpay link");
  await page.getByLabel(/Net cash counted/).fill("65");
  await page.getByText(/10.00 short/).waitFor();
  await click("Save count");
  assert.equal(events.length,3);
  await page.getByLabel(/Net cash counted/).fill("75");
  await page.getByText("Cash matches").waitFor();
  await click("Save count");
  await page.getByLabel("Day of month").fill("7");
  await click("Save schedule");
  await page.getByLabel("Receipt number").fill("R4");
  await page.getByLabel("Reason",{exact:true}).fill("Duplicate payment");
  await click("Request full refund");
  await page.getByText("Awaiting review by another administrator.").waitFor();
  assert.equal(await page.getByRole("button",{name:"Approve and record"}).count(),1);
  await page.getByLabel("Payout reference or rejection reason").fill("REF-123");
  await click("Approve and record");
  await click("Cancel");
  assert.equal(events.filter(e=>e.kind==="review").length,0);
  await click("Approve and record");
  await click("Record refund");
  for (let i = 0; i < 2; i++) {
    await page.getByTitle("Preview receipt PDF").click();
    const preview = page.getByRole("dialog").filter({ hasText: "Download PDF" });
    await preview.waitFor();
    assert.match(await preview.locator("iframe").getAttribute("src"), /^blob:/);
    assert.equal(page.context().pages().length, 1);
    await preview.getByRole("button", { name: "Close" }).click();
    await preview.waitFor({ state: "hidden" });
  }
  await page.goto(server.url.href + "?basic");
  await page.getByText(/downloads require an active Standard or Premium/).waitFor();
  for (const name of ["Invoice", "Receipt"]) {
    assert.ok(await page.getByRole("button", { name, exact: true }).isDisabled());
  }
  await page.goto(server.url.href + "?parent");
  await page.getByText("₹205.50", { exact: true }).waitFor();
  assert.equal(await page.getByText("Total Fees", {exact:true}).isVisible(), false);
  await page.setViewportSize({ width: 1200, height: 820 });
  await page.getByText("Total Fees", { exact: true }).waitFor();
  assert.equal(await page.getByText("Amount due", {exact:true}).isVisible(), false);
  await page.setViewportSize({ width: 390, height: 820 });
  await page.getByText("Pupil · East Route").waitFor({ timeout: 5000 });
  assert.equal(await page.getByRole("link", { name: /View position/ }).getAttribute("href"), "https://maps.google.com/?q=12,77");
  await page.getByRole("link", { name: "Pay via UPI" }).waitFor();
  assert.equal(await page.getByRole("link", { name: "Pay via UPI" }).count(), 1);
  assert.equal(await page.getByText(/Other receipts/).count(), 0);
  for (const [label, filename] of [["Invoice", "Invoice-due.pdf"], ["Receipt", "R1.pdf"]]) {
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: label, exact: true }).click(),
    ]);
    assert.equal(file.suggestedFilename(), filename);
    assert.equal(await Bun.file(await file.path()).slice(0, 4).text(), "%PDF");
  }
  assert.deepEqual(
    events.map((e) => e.kind),
    ["settings", "settings", "checkout", "count", "plan", "request", "review"],
  );
  assert.equal(events[2].feeId,"fee");
  assert.equal(events[0].upi, "fixture@bank");
  assert.equal(events[3].counted, 75);
  assert.equal(events[4].day, 7);
  assert.deepEqual(events[6],{kind:"review",id:"other",approve:true,reference:"REF-123"});
  console.log("Mobile refunds, settings, WhatsApp draft, reconciliation, schedule and PDF download passed");
} finally {
  await browser?.close();
  server.stop(true);
}
