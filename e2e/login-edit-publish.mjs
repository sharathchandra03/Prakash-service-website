import { chromium } from "playwright";
const B = process.env.BASE_URL ?? "http://localhost:3200";
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1500, height: 950 } }); const p = await ctx.newPage();
const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => m.type()==="error" && errs.push(m.text().slice(0,200)));
const ok = (n, c) => console.log((c ? "PASS " : "FAIL ") + n);
// unauthenticated access
let r = await p.goto(B + "/admin/pages"); ok("unauth /admin/pages redirects to login", p.url().includes("/admin/login"));
// wrong password
await p.fill("#email", "admin@example.com"); await p.fill("#password", "wrong-pass"); await p.click("button:has-text('Sign in')");
await p.waitForSelector("text=Incorrect email or password"); ok("wrong password rejected", true); await p.waitForTimeout(400);
await p.fill("#password", process.env.ADMIN_PASSWORD); await p.click("button:has-text('Sign in')");
await p.waitForURL(B + "/admin"); ok("login works", true);
await p.screenshot({ path: "/tmp/shots/admin-dash.png" });
await p.goto(B + "/admin/pages"); await p.screenshot({ path: "/tmp/shots/admin-pages.png" });
await p.click("text=Home Page >> nth=0"); await p.waitForURL(/\/admin\/pages\/[0-9a-f-]+$/);
await p.waitForSelector("text=01. Hero Section");
// edit headline in hero (first section is open)
const head = p.locator("textarea[id='f-headline']"); await head.fill("Your Phone,\n*Repaired* Fast.");
await p.click("button:has-text('Save draft')"); await p.waitForSelector("text=Draft saved");
ok("draft saved", true);
// public still old
let html = await (await fetch(B + "/")).text(); ok("public site NOT changed by draft", html.includes("Fixed") && !html.includes("Repaired"));
await p.waitForTimeout(1200); await p.screenshot({ path: "/tmp/shots/admin-editor.png" });
await p.click("button:has-text('Publish') >> nth=0"); await p.waitForSelector("text=Published. The live website");
ok("published", true);
await p.waitForTimeout(500);
html = await (await fetch(B + "/")).text(); ok("public site shows edit after publish", html.includes("Repaired"));
console.log("console errors:", errs.length ? errs : "none");
await b.close();
