import { chromium } from "playwright";
import sharp from "sharp";
const B = process.env.BASE_URL ?? "http://localhost:3200"; const ok = (n, c, x="") => console.log((c ? "PASS " : "FAIL ") + n + (c ? "" : " " + x));
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1500, height: 950 }, storageState: (process.env.AUTH_STATE ?? "e2e/.auth.json") }); const a = await ctx.newPage();
const errs=[]; a.on("pageerror", e=>errs.push(e.message));
const png = await sharp({ create: { width: 1600, height: 900, channels: 3, background: "#0ea5e9" } }).png().toBuffer();
const up = async (name, buf, type) => (await (await ctx.request.post(B + "/api/admin/media", { multipart: { files: { name, mimeType: type, buffer: buf } }, headers: { origin: B } })).json()).results[0];
let r = await up("hero test.png", png, "image/png"); ok("image upload works", r.ok, JSON.stringify(r)); const id = r.item.id;
const small = await ctx.request.get(`${B}/media/${id}?w=320`); const sb = await small.body(); const meta = await sharp(sb).metadata();
ok("served resized as WebP", small.headers()["content-type"] === "image/webp" && meta.width === 320, `${meta.format} ${meta.width}`);
r = await up("evil.png", Buffer.from("MZ\x90\x00 not an image at all"), "image/png"); ok("fake image (wrong contents) rejected", !r.ok);
r = await up("x.svg", Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), "image/svg+xml"); ok("SVG with script rejected", !r.ok);
r = await up("ok.svg", Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>'), "image/svg+xml"); ok("clean SVG accepted", r.ok);
// use it on a page section then try to delete
await a.goto(B + "/admin/pages"); await a.click("a:has-text('Edit') >> nth=0"); await a.waitForSelector("text=01. Hero Section");
// edit phone setting and nav through UI later; first reorder + hide a section
const before = await a.locator("li:has(button[aria-label^='Drag to reorder'])").count();
// hide the stats section (second)
await a.locator("li:has(button[aria-label='Drag to reorder Statistics']) label:has-text('Show') input").uncheck();
await a.click("button:has-text('Save draft')"); await a.waitForSelector("text=Draft saved");
let html = await (await fetch(B + "/")).text(); ok("hidden-in-draft section still live until publish", html.includes("Gadgets Repaired"));
await a.click("header button:has-text('Publish')"); await a.waitForSelector("text=Published. The live website");
html = await (await fetch(B + "/")).text(); ok("disabled section disappears after publish", !html.includes("Gadgets Repaired"));
await a.locator("li:has(button[aria-label='Drag to reorder Statistics']) label:has-text('Show') input").check();
await a.click("button:has-text('Save draft')"); await a.waitForSelector("text=Draft saved"); await a.click("header button:has-text('Publish')"); await a.waitForSelector("text=Published. The live website");
html = await (await fetch(B + "/")).text(); ok("re-enabled section returns", html.includes("Gadgets Repaired"));
// version history restore
await a.click("button[role=tab]:has-text('versions')"); await a.waitForSelector("button:has-text('Restore')"); ok("version history lists published versions", (await a.locator("button:has-text('Restore')").count()) >= 2);
// settings: change phone -> site-wide + {{phone}} token in FAQ copy
await a.goto(B + "/admin/settings"); await a.click("button:has-text('Contact & hours')"); await a.fill("#f-phoneDisplay", "+91 90000 11111"); await a.fill("#f-phoneTel", "+919000011111");
await a.click("button:has-text('Save contact & hours')"); await a.waitForSelector("text=saved. The website is updated");
html = await (await fetch(B + "/")).text();
ok("phone change updates header/footer/form", html.includes("+91 90000 11111") && html.includes("tel:+919000011111"));
ok("phone change reaches text inside FAQ/page copy via {{phone}}", (html.match(/\+91 90000 11111/g) ?? []).length >= 4 && !html.includes("7676 400 900"));
await a.fill("#f-phoneTel", "not a number"); await a.click("button:has-text('Save contact & hours')"); await a.waitForSelector("text=fix the highlighted"); ok("invalid phone rejected by validation", true);
await a.fill("#f-phoneDisplay", "+91 7676 400 900"); await a.fill("#f-phoneTel", "+917676400900"); await a.click("button:has-text('Save contact & hours')"); await a.waitForSelector("text=saved. The website is updated");
// navigation: rename item
await a.goto(B + "/admin/navigation"); await a.locator("button[aria-expanded]").first().click(); const lab = a.locator("input[id$='label']").first(); await lab.fill("Our Services");
await a.click("button:has-text('Save menu')"); await a.waitForSelector("text=Menu saved");
html = await (await fetch(B + "/")).text(); ok("renamed menu item appears on site", html.includes("Our Services"));
await lab.fill("Services"); await a.click("button:has-text('Save menu')"); await a.waitForSelector("text=Menu saved");
// redirect
await a.goto(B + "/admin/redirects"); await a.fill("#rf", "/old-repair-page"); await a.fill("#rt", "/services"); await a.click("button:has-text('Add redirect')"); await a.waitForSelector("td:has-text('/old-repair-page')");
const rr = await fetch(B + "/old-repair-page", { redirect: "manual" }); ok("custom redirect works (permanent)", [301, 308].includes(rr.status) && rr.headers.get("location")?.endsWith("/services"), rr.status);
const lr = await fetch(B + "/services.html", { redirect: "manual" }); ok("legacy .html URL redirects permanently", [301, 308].includes(lr.status) && lr.headers.get("location")?.endsWith("/services"));
// media: used file cannot be deleted
await a.goto(B + "/admin/blog/new"); await a.waitForSelector(".ProseMirror"); await a.fill("#p-title","Media guard post"); await a.click("button:has-text('Choose image')"); await a.waitForSelector("dialog[open] img"); await a.locator("dialog[open] ul button").first().click();
await a.click("dialog[open] button:has-text('Use this file')"); await a.click("button:has-text('Save draft')"); await a.waitForSelector("text=Draft saved");
const imgId = (await a.locator("img[src*='/media/']").first().getAttribute("src")).match(/media\/([0-9a-f-]{36})/)[1];
const del = await ctx.request.delete(`${B}/api/admin/media/${imgId}`, { headers: { origin: B } }); ok("media used by a post cannot be deleted (409)", del.status() === 409, del.status());
const unusedId = (await up("unused.png", png, "image/png")).item.id; const del2 = await ctx.request.delete(`${B}/api/admin/media/${unusedId}`, { headers: { origin: B } }); ok("unused media can be deleted", del2.ok());
console.log("page errors:", errs.length ? errs : "none");
await b.close();
