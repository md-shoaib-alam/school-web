import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
const mocks = {
  "@/store/use-app-store":
    'const user={currentTenantId:"t",currentUser:{id:"admin",role:"admin"}}; export const useAppStore=(pick)=>pick?pick(user):user',
  "@/features/identity/hooks/use-permissions":
    "export const useModulePermissions=()=>({canCreate:true,canEdit:true,canDelete:true})",
  "@/features/academics/hooks/use-academic-years": "export const useAcademicYears=()=>({data:[]})",
  "@/lib/api":
    'export const API_BASE="",logoutWithElysia=()=>{};export const api={get:async path=>path==="/school-operations"?{settings:{},gateway:{recent:[]},notices:[],items:[]}:[]};export const apiFetch=async path=>path.startsWith("/api/tickets")?fetch(path):Response.json([]);export const fetchAllStudents=async()=>[];',
  "next/navigation": `
 import {useSyncExternalStore} from 'react';
 const push=history.pushState.bind(history);
 history.pushState=(...args)=>{push(...args);dispatchEvent(new Event("popstate"))};
 function subscribe(fn){addEventListener("popstate",fn);return ()=>removeEventListener("popstate",fn)}
 export function useSearchParams(){return new URLSearchParams(useSyncExternalStore(subscribe,()=>location.search))}
 export const usePathname=()=>location.pathname;
 export const useParams=()=>({slug:"greenwood",screen:"fees"});
 export const useRouter=()=>({});
 `,
};
const build = await Bun.build({
  entrypoints: ["e2e/fee-tabs.tsx"],
  target: "browser",
  define: { "process.env": "{}", "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "school",
      setup(b) {
        b.onResolve({ filter: /.*/ }, (a) =>
          mocks[a.path] ? { path: a.path, namespace: "fixture" } : undefined,
        );
        b.onLoad({ filter: /.*/, namespace: "fixture" }, (a) => ({ loader: "js", contents: mocks[a.path] }));
      },
    },
  ],
});
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/api/tickets") {
      const status=url.searchParams.get("status") || "open";
      if(status==="on_hold") await Bun.sleep(550);
      return Response.json([{id:"fixture",_count:{messages:0},title:"Ticket "+status,status,createdAt:new Date().toISOString(),priority:"medium"}]);
    }
    if (new URL(req.url).pathname === "/app.js") return new Response(build.outputs[0]);
    return new Response('<div id="root"></div><script type="module" src="/app.js"></script>', {
      headers: { "Content-Type": "text/html" },
    });
  },
});
let browser;
try {
  browser = await chromium.launch({
    channel: existsSync("/Applications/Google Chrome.app") ? "chrome" : undefined,
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  await page.goto(server.url.origin + "/greenwood/fees");
  const bar = await page.getByRole("tablist").elementHandle();
  const tab = (name) => page.getByRole("tab", { name, exact: true });
  for (const [name, search] of [
    ["Categories", "?tab=categories"],
    ["Concessions", "?tab=concessions"],
    ["Settings", "?tab=settings"],
    ["Set Fees", ""],
  ]) {
    await tab(name).click();
    await page.getByRole("tab", { name, selected: true, exact: true }).waitFor();
    assert.equal(new URL(page.url()).search, search);
    assert(await bar.evaluate((el) => el.isConnected));
  }
  await page.goBack();
  await page.getByRole("tab", { name: "Settings", selected: true }).waitFor();
  await page.reload();
  await page.getByRole("tab", { name: "Settings", selected: true }).waitFor();
  await page.goto(server.url.origin+"/greenwood/tickets?year=2026#list");
  const tabs=await page.getByRole("tablist").elementHandle();
  const slow=page.waitForRequest(r=>r.url().includes("status=on_hold"));
  await tab("On Hold").click();
  await slow;
  await tab("Closed").click();
  await page.getByText("Ticket closed").first().waitFor();
  await page.waitForTimeout(650);
  assert(await page.getByText("Ticket closed").first().isVisible());
  assert(await tabs.evaluate(el=>el.isConnected));
  assert(page.url().endsWith("?year=2026&tab=closed#list"));
  await page.goBack();
  await page.getByRole("tab",{name:"On Hold",selected:true}).waitFor();
  await page.goForward();
  await page.reload();
  await page.getByRole("tab",{name:"Closed",selected:true}).waitFor();
  console.log("Ticket history, filters and out-of-order responses passed");
  assert.deepEqual(errors, []);
  console.log("Fee setup kept the tab bar mounted and preserved history and reload selection");
} finally {
  await browser?.close();
  server.stop(true);
}
