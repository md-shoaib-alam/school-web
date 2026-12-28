import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
const mocks = {
  "@/store/use-app-store":
    'const role=location.search.slice(1);export const useAppStore=()=>({currentTenantId:"school",currentUser:{id:role,role,tenantSlug:"demo"}})',
  "@/lib/api": "export const apiFetch=fetch;export const api={}",
  "next/navigation":
    "export const usePathname=()=>location.pathname;export const useRouter=()=>({push:()=>{}});export const useParams=()=>({})",
};
const build = await Bun.build({
  entrypoints: ["e2e/ai.tsx"],
  target: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "local",
      setup(b) {
        b.onResolve({ filter: /.*/ }, (a) =>
          mocks[a.path] ? { path: a.path, namespace: "fixture" } : undefined,
        );
        b.onLoad({ filter: /.*/, namespace: "fixture" }, (a) => ({ loader: "js", contents: mocks[a.path] }));
      },
    },
  ],
});
let allowed = false;
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (path === "/demo/ai")
      return new Response('<div id="root"></div><script src="/app.js"></script>', {
        headers: { "Content-Type": "text/html" },
      });
    if (path === "/app.js") return new Response(build.outputs[0]);
    if (req.method === "PUT") {
      allowed = (await req.json()).enabled;
      return Response.json({ allowed });
    }
    if (path.endsWith("/access")) return Response.json({ allowed });
    if (path.endsWith("/people"))
      return Response.json({
        people: [
          {
            id: "teacher",
            role: "teacher",
            name: "Test Teacher",
            email: "fixture@example.invalid",
            grantedAt: allowed ? "today" : null,
          },
        ],
      });
    if (path.endsWith("/permissions")) return Response.json({ permissions: { students: ["view"] } });
    if (path.endsWith("/status"))
      return Response.json({ aiEnabled: true, permissions: {students:["view"], attendance:["view"], classes:["view"]}, tokensUsed: 1, monthlyTokenLimit: 200, providers: [{provider:"groq",label:"Groq",model:"fixture"}] });
    if (req.method === "POST") {
      if ((await req.json()).prompt === "slow") await Bun.sleep(2000);
      return Response.json({ error: "Fixture provider unavailable" }, { status: 502 });
    }
    return Response.json({ conversations: [] });
  },
});
let browser;
try {
  browser = await chromium.launch({
    channel: existsSync("/Applications/Google Chrome.app") ? "chrome" : undefined,
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  page.on("pageerror", (e) => console.error(e.message));
  const visit = (role) => page.goto(server.url.origin + "/demo/ai?" + role);
  const button = (name) => page.getByRole("button", { name, exact: true });
  for (const role of ["student", "parent", "teacher", "staff"]) {
    await visit(role);
    await page.getByText("School AI access is required.").waitFor();
  }
  await visit("admin");
  await button("Show more").click();
  await button("Skills").click();
  await button("Run Daily attendance").waitFor();
  assert.equal(await button("Run Outstanding balances").count(), 0);
  await page.setViewportSize({ width: 320, height: 650 });
  await page.getByRole("searchbox").fill("attendance daily");
  assert.equal(await button("Run Absentees").count(), 0);
  await button("Edit question for Daily attendance").click();
  assert.equal(await page.getByRole("textbox").first().inputValue(), "Show attendance summary today");
  await page.setViewportSize({ width: 1280, height: 800 });
  await visit("admin");
  await button("Permissions").click();
  await button("Teacher & staff").click();
  await button("Allow").click();
  await button("Revoke").waitFor();
  assert(allowed);
  await visit("teacher");
  await page.getByText(/Guidance and drafts only/).waitFor();
  assert.equal(await button("Permissions").count(), 0);
  await button("Show more").click();
  await button("Skills").click();
  assert.equal(await button("Run Daily attendance").count(), 0);
  await button("Edit question for Revision lesson").click();
  const input = page.getByRole("textbox").first();
  await input.fill("hello");
  await button("Send").click();
  await page.getByText("Fixture provider unavailable").waitFor();
  assert.equal(await input.inputValue(), "hello");
  await input.fill("slow");
  await button("Send").click();
  await button("Stop").click();
  await page
    .getByText(/Stopped waiting/)
    .waitFor()
    .catch(async (error) => {
      console.log(await page.locator("body").innerText());
      throw error;
    });
  console.log("AI role gates, grant dialog, retry draft and stop passed");
} finally {
  await browser?.close();
  server.stop(true);
}
