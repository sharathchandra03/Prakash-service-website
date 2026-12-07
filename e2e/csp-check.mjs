import { chromium } from "playwright";
const b = await chromium.launch(); const p = await (await b.newContext({ storageState: (process.env.AUTH_STATE ?? "e2e/.auth.json") })).newPage(); const v=[];
p.on("console", m => /Content Security Policy|CSP|Refused/i.test(m.text()) && v.push(m.text().slice(0,200))); p.on("pageerror", e=>v.push("PAGEERR "+e.message.slice(0,150)));
for (const u of ["/","/services","/contact","/blog","/blog/5-signs-your-phone-battery-needs-replacement","/admin","/admin/pages","/admin/media"]) { await p.goto((process.env.BASE_URL ?? "http://localhost:3200")+u,{waitUntil:"networkidle"}); await p.waitForTimeout(300); }
// interactivity still works: accordion + drawer
await p.goto((process.env.BASE_URL ?? "http://localhost:3200") + "/"); await p.setViewportSize({width:390,height:800}); await p.click("button[aria-label='Open menu']"); const open = await p.locator("dialog[open]").count(); await p.keyboard.press("Escape");
await p.locator("#faq button").nth(1).scrollIntoViewIfNeeded(); await p.locator("#faq button").nth(1).click(); const exp = await p.locator("#faq button").nth(1).getAttribute("aria-expanded");
console.log("drawer opens:", open===1, "| faq toggles:", exp==="true", "| CSP violations:", v.length ? v : "none");
const r = await fetch((process.env.BASE_URL ?? "http://localhost:3200") + "/"); console.log("CSP header:", (r.headers.get("content-security-policy")||"").slice(0,90)+"…");
await b.close();
