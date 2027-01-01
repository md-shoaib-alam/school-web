// bun --no-env-file e2e/subscriptions.mjs
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SchoolCard } from "../src/features/billing/super-admin/school-subscriptions/SchoolCard";
import { SchoolTable } from "../src/features/billing/super-admin/school-subscriptions/SchoolTable";
import SubscriptionHeader from "../src/features/billing/admin/subscription/SubscriptionHeader";
import { CurrentPlanBanner } from "../src/features/billing/parent/subscription/CurrentPlanBanner";
import { licenseStatus, schoolPlanName, studentUsage } from "../src/features/billing/lib/school-subscription";

const tenant = { id:"1", name:"Greenwood", status:"active", studentCount:100, maxStudents:200 };
for (const [plan, label] of Object.entries({
  enterprise:"Enterprise Plan", basic:"Starter Plan", standard:"Growth Plan", premium:"Institution Plan"
})) {
  const school = { ...tenant, plan };
  const header = renderToStaticMarkup(createElement(SubscriptionHeader, {
    schoolName:school.name, planName:schoolPlanName(plan), status:school.status
  }));
  assert(header.includes(label));
  for (const component of [SchoolCard, SchoolTable]) {
    const html = renderToStaticMarkup(createElement(component, {
      tenant:school, tenants:[school], currentPage:1, itemsPerPage:10
    }));
    for (const value of [label, "100 / 200", "50%"]) assert(html.includes(value), value);
  }
}
assert.equal(studentUsage({studentCount:1,maxStudents:0}).percent,"—");
assert.equal(studentUsage({studentCount:3,maxStudents:2}).width,100);
assert.equal(licenseStatus("trial","2027-01-01","2027-01-01"),"trial");
assert.equal(licenseStatus("trial","2027-01-01","2027-01-02"),"expired");
assert.equal(licenseStatus("suspended","2027-01-01","2027-01-02"),"suspended");
const banner = renderToStaticMarkup(createElement(CurrentPlanBanner, {
  subscription:{planName:"Standard",status:"active",autoRenew:false,endDate:"2099-01-01"}
}));
assert(banner.includes("Auto-renew off") && !banner.includes("Cancel plan"));
console.log("School header, table, card, usage, expiry and parent renewal display passed");

const { PLANS } = await import("../src/features/billing/parent/subscription/constants");
const { PlanCard } = await import("../src/features/billing/parent/subscription/PlanCard");
const expected = {basic:[0,0,0],standard:[19,49,149],premium:[49,129,399]};
for (const plan of PLANS) {
  for (const [index,cycle] of ["monthly","quarterly","yearly"].entries()) {
    const html = renderToStaticMarkup(createElement(PlanCard, { plan, cycle, isActive:false, processing:false }));
    const price = expected[plan.id][index];
    assert(html.includes(price ? "₹"+price : "Free"));
  }
}
console.log("Parent checkout prices passed for all plans and billing cycles");
