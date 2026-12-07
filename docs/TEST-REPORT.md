# Testing and validation report

All results below were produced on the final build (`next build` + `next start`) on macOS, Node 20, using an embedded PostgreSQL (PGlite). Nothing was deployed. Where something could not be tested, it says so.

## Automated checks
| Check | Result |
|---|---|
| `npm run typecheck` (TypeScript strict) | 0 errors |
| `npm run lint` | 0 errors (a few harmless warnings) |
| `npm test` (Vitest, 6 files) | **80 passed** |
| `npm run test:pg` (production `pg` driver, 11 checks) | **11 passed** |
| `npm run build` | succeeds |
| `npm audit --omit=dev` | 2 findings, both the PostCSS copy bundled inside Next.js 15.5 (build-time only, see SECURITY.md). |

What the 80 unit/database tests cover: HTML sanitiser against 14 XSS payloads plus keep-what-matters cases; Word, Google Docs and ChatGPT-style paste cleaning; SEO checks and readability; video embed URL rules; all migrations, constraints, cascades and the original-content seed (6 pages, 31 sections, 6 posts, original phone/prices intact); blog visibility rules (draft, future, scheduled-due, archived, deleted); rate limiter; role/permission matrix; enquiry validation; CSV formula injection; unsafe link and webhook rules; `{{token}}` replacement; section schema rejecting `javascript:` links.

## Browser tests (`e2e/`, Playwright against the production build)
| Script | Checks | Result |
|---|---|---|
| `login-edit-publish.mjs` | login, wrong password, draft vs live | passed (earlier run; superseded by the scripts below) |
| `enquiries-and-roles.mjs` | form validation, submit, UTM saved, honeypot, too-fast bot, cross-origin block, 429 rate limit, admin list/status/notes, CSV export, anonymous and Blog Author access denied (pages and APIs), full JSON backup | **24 / 24** |
| `cms-media-settings.mjs` | upload, WebP resizing, fake file and scripted SVG rejected, hide/show section with draft then publish, version history, phone change reaching header, footer and page copy, invalid phone rejected, menu rename, custom and legacy redirects, in-use media cannot be deleted | **17 / 17** |
| `blog-editor-schedule.mjs` | paste from Word-style HTML (heading, bold, link, list, table kept; junk, `javascript:` link and script removed), save draft (not public), publish (public, TOC, Article data), unpublish, **schedule 75 s ahead and confirm it becomes public by itself** | **20 / 20**, no console errors |
| `viewport-sweep.mjs` | 8 routes × widths 320, 375, 390, 430, 768, 1024, 1440, 1920, horizontal overflow | **0 of 64** overflow (one real 320 px form overflow was found and fixed) |
| `cross-browser.mjs` | iPhone 13 and iPad Mini (WebKit), desktop WebKit, desktop Firefox: overflow, menu drawer, accordion, script errors | **26 / 26** |
| `csp-check.mjs` | no CSP violations on 8 pages; menu and accordion still work under the policy | passed |

## Lighthouse (lab, local production server, headless Chrome, default throttling)
Performance / Accessibility / Best practices / SEO, then LCP / CLS / TBT.

| Page | Device | Perf | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| home | mobile | 81 | 100 | 100 | 100 | 3.7 s | 0 | 370 ms |
| home | desktop | 100 | 100 | 100 | 100 | 0.8 s | 0.001 | 30 ms |
| services | mobile | 86 | 100 | 100 | 100 | 3.4 s | 0 | 280 ms |
| services | desktop | 100 | 100 | 100 | 100 | 0.8 s | 0 | 40 ms |
| how-it-works | mobile | 84 | 100 | 100 | 100 | 3.4 s | 0 | 330 ms |
| how-it-works | desktop | 100 | 100 | 100 | 100 | 0.7 s | 0 | 10 ms |
| why-us | mobile | 88 | 100 | 100 | 100 | 3.3 s | 0 | 240 ms |
| why-us | desktop | 100 | 100 | 100 | 100 | 0.7 s | 0 | 30 ms |
| blog | mobile | 85 | 100 | 100 | 100 | 3.5 s | 0 | 280 ms |
| blog | desktop | 100 | 100 | 100 | 100 | 0.8 s | 0 | 20 ms |
| contact | mobile | 86 | 100 | 100 | 100 | 3.3 s | 0 | 290 ms |
| contact | desktop | 100 | 100 | 100 | 100 | 0.8 s | 0 | 40 ms |

How to read this honestly:
- Accessibility, Best practices and SEO are 100 on every page tested. Desktop performance is 100.
- **Mobile performance is 81–88, and Lighthouse's simulated mobile LCP is 3.3–3.7 s, which misses the 2.5 s target.** CLS (0) and TBT (240–370 ms) are within target.
- With the same phone-class conditions applied directly in Chrome (4× CPU slowdown, 1.6 Mbps, 150 ms latency) the measured LCP is 1.4 s on the home page (`e2e/lcp-throttled.mjs`), so real devices on decent 4G should land under 2.5 s. Treat the Lighthouse number as the conservative one.
- Remaining cost is JavaScript on the home page (about 185 kB first-load, mostly React, Motion and the booking form). A first pass fixed a much larger problem (a blurred, animated hero layer caused 9 s of main-thread blocking; now ~0.4 s).
- INP is a field metric and was not measured. The page does little work per interaction and TBT is low.
- The `/blog/<slug>` pages score 66 on SEO only because the six imported articles are intentionally `noindex` until their full text is written.
- Lab scores are not a guarantee for real-world Core Web Vitals. Check Search Console's report after launch.

## Not tested / limits
- **No real Android or iOS devices.** iOS Safari behaviour is covered only by WebKit emulation; Android only by Chromium emulation.
- **No real PostgreSQL server** (no Docker or psql here). The `pg` driver was exercised against PGlite over TCP, which speaks the same protocol but is not PostgreSQL itself. Run `npm run db:seed` against your real database and click through the admin once after deploy.
- Analytics tags were not tested against real GA4/GTM/Meta/Ads accounts (no IDs). The loading, consent gating and event code was verified without IDs only.
- Email notification (SMTP) was not sent to a real server. Webhook delivery was tested only for URL validation.
- Password-reset links were not browser-tested end to end.
- Not implemented: slash commands in the editor, creating brand-new pages from the admin (existing pages can add/remove/reorder sections), live-as-you-type preview (preview refreshes on Save draft), two-factor sign-in, an automated test for image drag-and-drop and clipboard images (the code path exists, upload API is tested).
- shadcn/ui was not used; the admin uses its own small component set.

## Update
Inner-page headers now have per-page animated graphics (migration 002/003). Re-measured on mobile: services 85–88, how-it-works 86, why-us 89, blog 83, contact 86; accessibility, best practices and SEO stay 100; 0 overflow in the 64-combination viewport sweep.
