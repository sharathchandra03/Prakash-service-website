import { chromium } from "playwright";
const B = process.env.BASE_URL ?? "http://localhost:3200";
const pages = ["/", "/services", "/how-it-works", "/why-us", "/blog", "/contact", "/blog/5-signs-your-phone-battery-needs-replacement", "/nope-404"];
const widths = [320, 375, 390, 430, 768, 1024, 1440, 1920];
const b = await chromium.launch(); let bad = 0, total = 0;
for (const w of widths) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 800, hasTouch: w < 800 }); const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => m.type()==="error" && errs.push(m.text().slice(0,120)));
  for (const u of pages) {
    await p.goto(B + u, { waitUntil: "load" }); await p.waitForTimeout(250); total++;
    const r = await p.evaluate(() => {
      const W = document.documentElement.clientWidth; const sw = document.documentElement.scrollWidth;
      const offenders = [];
      for (const el of document.body.querySelectorAll("*")) {
        const cs = getComputedStyle(el); if (cs.position === "fixed" || cs.display === "none") continue;
        const r = el.getBoundingClientRect(); if (r.width === 0) continue;
        if (r.right > W + 1 || r.left < -1) {
          let p = el.parentElement, scroller = false; while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") { scroller = true; break; } p = p.parentElement; }
          if (!scroller) offenders.push(el.tagName + "." + String(el.className).slice(0, 50));
        }
      }
      const small = [...document.querySelectorAll("a,button,input,select,textarea")].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== "hidden" && (r.height < 24 || r.width < 24) && !e.closest(".sr-only") && getComputedStyle(e).position !== "absolute"; }).length;
      return { over: sw > W + 1, sw, W, offenders: offenders.slice(0, 3), small };
    });
    if (r.over || r.offenders.length) { bad++; console.log("FAIL", w, u, JSON.stringify(r)); }
  }
  if (errs.length) console.log("console errors @", w, errs.slice(0, 3));
  await ctx.close();
}
console.log(`checked ${total} page/width combinations, ${bad} with horizontal overflow`);
await b.close();
