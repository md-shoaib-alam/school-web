import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
const build=await Bun.build({entrypoints:["e2e/list-search.tsx"],target:"browser",define:{"process.env.NODE_ENV":'"production"'}});
const server=Bun.serve({hostname:"127.0.0.1",port:0,fetch(req){
  if(new URL(req.url).pathname==="/app.js")return new Response(build.outputs[0]);
  return new Response('<div id="root"></div><script src="/app.js"></script>',{headers:{"content-type":"text/html"}});
}});
const browser=await chromium.launch({channel:existsSync("/Applications/Google Chrome.app")?"chrome":undefined});
try {
  const page=await browser.newPage();
  page.setDefaultTimeout(4000);
  for(const list of ["teachers","staff","parents"]){
    await page.goto(server.url.href+list+"?limit=30&page=3&search=Sam#list");
    await page.getByText("Sam · 3 · 30").waitFor();
    await page.locator("input").fill("A & B");
    await page.getByText("A & B · 1 · 30").waitFor();
    assert.equal(new URL(page.url()).searchParams.get("search"),"A & B");
    await page.getByText("Next").click();
    await page.reload();
    await page.getByText("A & B · 2 · 30").waitFor();
    await page.getByText("Details").click();
    await page.goBack();
    await page.getByText("A & B · 2 · 30").waitFor();
    await page.locator("input").fill("");
    await page.waitForURL(url=>!url.searchParams.has("search"));
    assert.equal(new URL(page.url()).hash,"#list");
  }
  console.log("Search, pagination, reload, back and clearing passed");
} finally { await browser.close();server.stop(true); }
