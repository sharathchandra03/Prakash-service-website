import { chromium } from "playwright";
const b = await chromium.launch(); const ctx = await b.newContext({ viewport:{width:412,height:823}, deviceScaleFactor:2, isMobile:true, hasTouch:true }); const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8});
await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
await p.addInitScript(() => { window.__lcp=[]; new PerformanceObserver(l=>{for(const e of l.getEntries()) window.__lcp.push([Math.round(e.startTime), e.element?.tagName+"."+(e.element?.className||"").toString().slice(0,40), Math.round(e.size)]);}).observe({type:"largest-contentful-paint",buffered:true}); });
for (const u of ["/","/services"]) { await p.goto((process.env.BASE_URL ?? "http://localhost:3200")+u,{waitUntil:"load"}); await p.waitForTimeout(3500);
 const fcp = await p.evaluate(()=>Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime));
 console.log(u,"FCP",fcp,"LCP candidates:",JSON.stringify(await p.evaluate(()=>window.__lcp))); }
await b.close();
