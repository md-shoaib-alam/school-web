import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";

const build = await Bun.build({
  entrypoints: ["e2e/payment.tsx"], target: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{ name: "local-transport", setup(builder) {
    builder.onResolve({filter:/^@\/store\/use-app-store$/}, () => ({path:"store", namespace:"store"}));
    builder.onLoad({filter:/.*/,namespace:"store"},()=>({loader:"js",contents:'export const useAppStore=()=>({currentTenantName:"Greenwood School"})'}));
    builder.onResolve({ filter: /^(@\/lib|\.)\/api$/ }, () => ({ path: "api", namespace: "fixture" }));
    builder.onLoad({ filter: /.*/, namespace: "fixture" }, () => ({ loader: "js", contents: `
      export const API_BASE="/api";
      export const apiFetch = (path, options) => fetch(path, options);
      export const api = {
        get: path => fetch('/api'+path).then(r => r.json()),
        post: async (path, data) => {
          const res = await fetch('/api'+path, {method:'POST',body:JSON.stringify(data)});
          if(!res.ok) throw Error('Try again');
          return res.json();
        },
      };
    ` }));
  } }],
});
const port = Number(process.env.TEST_API_PORT);
let auth;
if (port) {
  assert.ok(Number.isInteger(port) && port > 0 && port <= 65535 && process.env.TEST_PASSWORD);
  const login = await fetch("http://127.0.0.1:"+port+"/api/auth/login", {
    method:"POST",headers:{"content-type":"application/json"},
    body:JSON.stringify({email:"fixture@example.invalid",password:process.env.TEST_PASSWORD}),
  });
  assert.equal(login.status,200);
  auth = (await login.json()).token;
  assert.ok(auth);
}
let liveReceipt;
const failures = [];
const receipts = [];
const manual = [];
const students = Array.from({ length: 101 }, (_, i) => ({id: String(i), name: 'Pupil '+i, rollNumber: String(i), className:'Grade 5', classId:'c'}));
const server = Bun.serve({ hostname: "127.0.0.1", port: 0, async fetch(req) {
  const url = new URL(req.url);
  const json = Response.json;
  if (port && url.pathname.startsWith("/api/")) {
    const body = req.method === "POST" ? await req.text() : undefined;
    const res = await fetch("http://127.0.0.1:"+port+url.pathname+url.search,{
      method:req.method,body,headers:{"content-type":"application/json",authorization:"Bearer "+auth,"x-tenant-id":"t"},
    });
    if (!res.ok) failures.push([url.pathname,res.status]);
    if (body && url.pathname === "/api/fees") manual.push(JSON.parse(body));
    if (body && url.pathname === "/api/fee-receipts") {
      receipts.push(JSON.parse(body));
      if (res.ok) liveReceipt = (await res.clone().json()).receiptNumber;
      // Lose the first response after the actual transaction committed.
      if (receipts.length === 1 && res.ok) return new Response(null,{status:503});
    }
    return new Response(await res.arrayBuffer(),{status:res.status,headers:{"content-type":"application/json"}});
  }
  if(url.pathname.startsWith("/api/public/")) return new Response("PDF preview fixture");
  switch (url.pathname) {
    case "/": return new Response('<div id="root"></div><script src="/bundle.js"></script>', {headers:{'content-type':'text/html'}});
    case "/bundle.js": return new Response(build.outputs[0]);
    case "/api/classes": return json([{id:'c', name:'Grade 5', section:'A'}]);
    case "/api/students": {
      const offset = (Number(url.searchParams.get('page')) - 1) * 100;
      return json({total:101,items:students.slice(offset,offset+100)});
    }
    case "/api/fee-documents": {
      const input = await req.json();
      return json({pdfPath:"/public/"+(input.receiptNumber?"receipts":"invoices")+"/doc/pdf?expires=123&sig=test",token:"a".repeat(64)+"."+"b".repeat(43),reference:input.receiptNumber||"INV/2026/123",issued:"2026-12-16"});
    }
    case "/api/fees":
      if (url.searchParams.get("mode") === "student-balances") {
        const paid = receipts.length > 1 ? 60.25 : 20;
        const rows = students.map((s,i) => ({
          ...s, admissionNo: "ADM"+i, billed: 100, paid: i === 100 ? paid : 100,
          due: i === 100 ? 100 - paid : 0, status: i === 100 ? "partial" : "paid"
        })).filter(s => (!url.searchParams.get("status") || s.status === url.searchParams.get("status")) &&
          (s.name + " " + s.admissionNo).includes(url.searchParams.get("search") || ""));
        const offset = (Number(url.searchParams.get("page")) - 1) * 25;
        return json({items: rows.slice(offset,offset+25),total:rows.length,
          billed:100*rows.length, paid:rows.reduce((a,r)=>a+r.paid,0), due:rows.reduce((a,r)=>a+r.due,0)});
      }
      if (req.method === 'POST') {
        manual.push(await req.json());
        return json({paidAmount:90, concession:10, receiptNumber:'R2'});
      }
      return json({total:1,items:[{id:'f', studentId:'100', amount:110, concession:10,
        paidAmount:receipts.length > 1 ? 60.25 : 20, type:'Books', dueDate:'2026-04-01',status:'partially_paid'}]});
    case "/api/fee-receipts":
      if(req.method !== 'POST') return json({total:1,items:[{
        id:'previous',receiptNumber:'PREVIOUS',paidDate:'2026-03-01',paymentMethod:'cash',paidAmount:20,status:'completed',
      }]});
      receipts.push(await req.json());
      return receipts.length === 1 ? new Response(null,{status:503}) : json({receiptNumber:'R1',studentId:'100',studentName:'Pupil 100',paidAmount:40.25,
        concessionTotal:0,paymentMethod:'cash',paidDate:'2026-12-16',status:'completed',
        feeItems:[{feeCategoryName:'Books',amount:40.25,paidAmount:40.25,concession:0,
          charge:{amount:110,concession:10,previouslyPaid:20,balance:39.75}}]});
    default: return json([]);
  }
}});
let browser;
try {
  browser = await chromium.launch({channel: existsSync('/Applications/Google Chrome.app') ? 'chrome' : undefined});
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  page.on("pageerror", error => console.error(error.stack));
  await page.goto(server.url.href);
  if (!port) {
    await page.getByText("Next", {exact:true}).click();
    await page.getByText("Pupil 25", {exact:true}).waitFor();
    await page.getByText("View Receipt", {exact:true}).first().click();
    await page.getByRole("dialog").getByText("PREVIOUS").waitFor();
    await page.keyboard.press("Escape");
    await page.getByLabel("Fee status").click();
    await page.getByRole("option",{name:"Part paid"}).click();
  }
  const selectStudent = async (readonly = false) => {
    await page.getByPlaceholder(/Search by name/).fill(port ? "Pupil 100" : "ADM100");
    const row = page.getByRole("row").filter({ hasText: "Pupil 100" });
    await row.getByText(readonly ? "View Details" : "Collect Payment").click();
  };
  await selectStudent();
  if (!port) {
    await page.getByText("PREVIOUS", {exact:true}).waitFor();
    assert.equal(new URL(page.url()).searchParams.get("search"),"ADM100");
    const [pdf] = await Promise.all([page.waitForEvent("popup"), page.getByRole("button",{name:"Invoice",exact:true}).click()]);
    await pdf.waitForURL("**/public/invoices/doc/pdf?**");
    await pdf.close();
    await page.locator("dd").filter({hasText:/^₹80$/}).waitFor();
  }
  await page.getByText("Select All", {exact:true}).click();
  const input = page.getByRole("spinbutton");
  assert.equal(await input.inputValue(), "80");
  await input.fill('40.25');
  const pay = page.getByRole("button", {name:/Pay ₹40.25/});
  await pay.click();
  await pay.click();
  await page.getByText(port ? liveReceipt : 'R1', {exact:true}).waitFor();
  if (!port) {
    const [pdf] = await Promise.all([page.waitForEvent("popup"), page.getByRole("dialog").getByRole("button",{name:"Receipt",exact:true}).click()]);
    await pdf.waitForURL("**/public/receipts/doc/pdf?**");
    await pdf.close();
  }
  assert.equal(receipts.length, 2);
  assert.deepEqual(receipts[0],receipts[1]);
  assert.ok(receipts[0].requestId);
  assert.equal(receipts[0].expectedBalance,80);
  assert.equal(receipts[0].studentId,port ? 'live' : '100');
  await page.keyboard.press('Escape');
  if (!port) await page.locator("dd").filter({hasText:/^₹39[.]75$/}).waitFor();
  await page.getByText('Add Fee', {exact:true}).click();
  await page.getByPlaceholder(/Uniform Fee/).fill('Books');
  await page.locator('#amount').fill('100');
  await page.getByRole('button',{name:'Record Payment',exact:true}).click();
  await page.getByRole('dialog').waitFor({state:'hidden'});
  assert.equal(manual.length,1);
  assert.equal(manual[0].paymentMethod,'cash');
  assert.ok(manual[0].requestId);
  assert.equal(receipts.length,2);
  if (!port) {
    await page.getByText("Back to list").click();
    await page.getByRole("row").filter({hasText:"Pupil 100"}).getByText("₹39.75").waitFor();
    assert.equal(await page.getByLabel("Fee status").innerText(),"Part paid");
    await page.setViewportSize({width:390,height:820});
    await page.goto(server.url.href + "?readonly");
    await selectStudent(true);
    await page.locator("dd").filter({hasText:/^₹39[.]75$/}).waitFor();
    await page.getByText("PREVIOUS", {exact:true}).waitFor();
    assert.equal(await page.getByRole("checkbox").count(), 0);
    assert.equal(await page.getByRole("button", {name:/Add Fee|Select All|Pay ₹/}).count(), 0);
  }
  assert.deepEqual(failures, []);
  console.log('Chrome payment flow passed including pagination, partial payment retry and manual entry.');
} finally {
  await browser?.close();
  server.stop(true);
}
