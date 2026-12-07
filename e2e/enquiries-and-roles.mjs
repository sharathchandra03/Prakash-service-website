import { chromium, request } from "playwright";
const B = process.env.BASE_URL ?? "http://localhost:3200"; const ok = (n, c, x="") => console.log((c ? "PASS " : "FAIL ") + n + (c ? "" : " " + x));
const b = await chromium.launch(); const anon = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await anon.newPage();
await p.goto(B + "/contact"); await p.waitForSelector("#f-name"); await p.waitForTimeout(2300);
// client validation
await p.click("button[type=submit]"); await p.waitForSelector("#e-name");
ok("client validation shows errors for empty form", (await p.locator(".field-error").count()) >= 3);
await p.fill("#f-name","Test Customer ᴱ=1+1"); await p.fill("#f-phone","98765 43210"); await p.selectOption("#f-device","iPhone"); await p.fill("#f-msg","=HYPERLINK(\"http://x\") screen cracked after drop");
await p.goto(B + "/contact?utm_source=google&utm_medium=cpc&utm_campaign=screen-repair"); await p.waitForSelector("#f-name"); await p.waitForTimeout(2300);
await p.fill("#f-name","Test Customer"); await p.fill("#f-phone","98765 43210"); await p.selectOption("#f-device","iPhone"); await p.fill("#f-msg","=HYPERLINK(\"http://x\") screen cracked after drop");
await p.click("button[type=submit]"); await p.waitForSelector("[role=status]:has-text('Booking request sent')", { timeout: 15000 });
ok("valid booking submits and shows success message", true);
// API-level spam protection
const api = await request.newContext({ extraHTTPHeaders: { origin: B } });
const post = (data) => api.post(B + "/api/enquiries", { data });
const good = { name: "API Tester", phone: "9876543210", device: "iPhone", message: "api test message", startedAt: Date.now() - 10000 };
let r = await post({ ...good, website: "http://spam.example" }); ok("honeypot: bot gets a fake success", r.ok() && (await r.json()).ok === true);
r = await post({ ...good, startedAt: Date.now() }); ok("too-fast submit silently dropped (still 200)", r.ok());
r = await api.post(B + "/api/enquiries", { data: good, headers: { origin: "https://evil.example" } }); ok("cross-origin POST rejected", r.status() === 403, r.status());
r = await post({ ...good, phone: "12" }); ok("server-side validation returns 422", r.status() === 422, r.status());
let last = 0; for (let i = 0; i < 6; i++) last = (await post(good)).status(); ok("rate limit returns 429 after repeated submissions", last === 429, last);
// admin side
const ctx = await b.newContext({ viewport: { width: 1400, height: 900 }, storageState: (process.env.AUTH_STATE ?? "e2e/.auth.json") }); const a = await ctx.newPage();
await a.goto(B + "/admin/enquiries"); const text = await a.locator("main, body").innerText();
ok("enquiry appears in admin list", text.includes("Test Customer"));
ok("honeypot / too-fast submissions were NOT stored", !text.includes("spam.example") && (text.match(/API Tester/g) ?? []).length <= 3, (text.match(/API Tester/g) ?? []).length);
await a.locator("li", { hasText: "Test Customer" }).first().locator("button[aria-expanded]").click();
ok("campaign tracking (UTM) saved with the enquiry", (await a.locator("body").innerText()).includes("utm_source=google"));
await a.locator("select[id^='s-']").first().selectOption("contacted"); await a.locator("textarea[id^='n-']").first().fill("Called customer, booked for 5pm");
await a.locator("button:has-text('Save')").first().click(); await a.waitForSelector("text=Saved.");
await a.reload(); ok("status + internal note persist", (await a.locator("body").innerText()).includes("contacted"));
const csvRes = await ctx.request.get(B + "/api/admin/enquiries/export?status=contacted"); const csv = await csvRes.text();
ok("CSV export works and neutralises formulas", csvRes.ok() && csv.includes("Test Customer") && csv.includes("\"'=HYPERLINK"), csv.slice(0,200));
ok("anonymous user cannot export", (await request.newContext().then(c => c.get(B + "/api/admin/enquiries/export"))).status() === 401);
ok("anonymous user cannot call media API", (await (await request.newContext()).get(B + "/api/admin/media")).status() === 401);
// RBAC: create a blog author
await a.goto(B + "/admin/users"); await a.fill("#un","Author One"); await a.fill("#ue","author@example.com"); await a.selectOption("#ur","blog_author"); await a.fill("#up","AuthorPass-12345");
await a.click("button:has-text('Create user')"); await a.waitForSelector("text=User created.");
const actx = await b.newContext({ viewport: { width: 1400, height: 900 } }); const u = await actx.newPage();
await u.goto(B + "/admin/login"); await u.fill("#email","author@example.com"); await u.fill("#password","AuthorPass-12345"); await u.click("button:has-text('Sign in')"); await u.waitForURL(B + "/admin");
const nav = await u.locator("aside nav").innerText();
ok("author sidebar hides Settings/Users/Enquiries/Pages", !/Settings|Users|Enquiries|Pages|Navigation/.test(nav.replace("Blog Posts","")), nav.replace(/\n/g," "));
for (const path of ["/admin/settings", "/admin/users", "/admin/enquiries", "/admin/pages", "/admin/activity"]) { await u.goto(B + path); ok(`author blocked from ${path}`, u.url().includes("/admin?denied=1"), u.url()); }
ok("author cannot export enquiries (API)", (await actx.request.get(B + "/api/admin/enquiries/export")).status() === 401);
ok("author cannot download full backup", (await actx.request.get(B + "/api/admin/export")).status() === 401);
await u.goto(B + "/admin/blog/new"); await u.waitForSelector(".ProseMirror");
ok("author editor has no Publish/Schedule controls", (await u.locator("header button:has-text('Publish')").count()) === 0 && (await u.locator("button:has-text('Schedule')").count()) === 0);
const ex = await (await ctx.request.get(B + "/api/admin/export")).json(); ok("super admin full JSON backup works", Array.isArray(ex.pages) && ex.pages.length === 6 && !JSON.stringify(ex).includes("password_hash"));
await b.close();
