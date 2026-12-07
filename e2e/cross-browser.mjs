// Smoke test in WebKit (Safari/iOS engine) and Firefox, with phone-sized and desktop viewports.
import { webkit, firefox, devices } from "playwright";
const B = process.env.BASE_URL ?? "http://localhost:3200";
let fail = 0; const ok = (n, c, x = "") => { if (!c) fail++; console.log((c ? "PASS " : "FAIL ") + n + (c ? "" : " " + x)); };
for (const [name, engine, opts] of [["iPhone 13 (WebKit)", webkit, devices["iPhone 13"]], ["iPad Mini (WebKit)", webkit, devices["iPad Mini"]], ["Desktop Safari engine", webkit, { viewport: { width: 1440, height: 900 } }], ["Firefox desktop", firefox, { viewport: { width: 1440, height: 900 } }]]) {
  const b = await engine.launch(); const ctx = await b.newContext(opts); const p = await ctx.newPage(); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message.slice(0, 120)));
  for (const u of ["/", "/services", "/contact", "/blog"]) {
    await p.goto(B + u, { waitUntil: "load" }); await p.waitForTimeout(600);
    const over = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    ok(`${name} ${u} no horizontal overflow`, !over);
  }
  await p.goto(B + "/"); await p.waitForTimeout(500);
  const small = (opts.viewport?.width ?? 0) < 1024;
  if (small) { await p.click("button[aria-label='Open menu']"); ok(`${name} menu drawer opens`, (await p.locator("dialog[open]").count()) === 1); await p.keyboard.press("Escape"); }
  await p.locator("#faq button").nth(1).scrollIntoViewIfNeeded(); await p.locator("#faq button").nth(1).click(); ok(`${name} FAQ accordion toggles`, (await p.locator("#faq button").nth(1).getAttribute("aria-expanded")) === "true");
  ok(`${name} no script errors`, errs.length === 0, errs.join("|"));
  await b.close();
}
process.exit(fail ? 1 : 0);
