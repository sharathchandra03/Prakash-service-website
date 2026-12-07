// Signs in once and saves the session so the other scripts do not hit the login rate limit.
// Usage: BASE_URL=http://localhost:3200 ADMIN_EMAIL=... ADMIN_PASSWORD=... node e2e/auth.mjs
import { chromium } from "playwright";
const B = process.env.BASE_URL ?? "http://localhost:3200";
const b = await chromium.launch(); const c = await b.newContext(); const p = await c.newPage();
await p.goto(B + "/admin/login");
await p.fill("#email", process.env.ADMIN_EMAIL); await p.fill("#password", process.env.ADMIN_PASSWORD);
await p.click("button:has-text('Sign in')"); await p.waitForURL(B + "/admin");
await c.storageState({ path: process.env.AUTH_STATE ?? "e2e/.auth.json" }); await b.close(); console.log("session saved");
