# Phase 1: Audit of the existing website

Audited: `/Service website` (own git repo, working tree clean). The original is left untouched. The new app will be built in a separate folder, `/prakash-web`.

## 1. What exists

Static site: 6 HTML pages, one `styles.css` (88 KB), one `animations.js` (15 KB). No build step, no backend, no database, no `package.json`. GSAP 3.12.5 loads from a CDN.

| File | Public URL (canonical) | Sections |
|---|---|---|
| index.html | `/` | Hero, stats, services, how it works, why us, 3 service modes, brands marquee, 3 testimonials, FAQ (10 items), booking form, footer |
| services.html | `/services.html` | Hero, mobile/laptop/Apple service cards, CTA |
| how-it-works.html | `/how-it-works.html` | 4 steps, service modes, FAQ preview, CTA |
| why-us.html | `/why-us.html` | Hero, stats, trust points, testimonials, CTA |
| blog.html | `/blog.html` | Hero, 6 hardcoded article cards (no article pages), tips, CTA |
| contact.html | `/contact.html` | Hero, booking form, quick contact |

Navigation: Services, How It Works, Why Us, Blog, Contact, plus a "Book My Repair" CTA. Footer repeats these links plus phone, email, Instagram and map.

## 2. Brand identity (preserved)

- Colours: primary `#0EA5E9`, dark `#0369A1`, tint `#BAE6FD`, surface `#F8FAFC`, text `#0F172A / #334155 / #64748B`. Light theme only. The client brief says the client dislikes dark mode, heavy animation and slow loading.
- Fonts: Bricolage Grotesque (display), Plus Jakarta Sans (body).
- Tone: trustworthy, fast, affordable, friendly. Primary CTA "Book My Repair", secondary "WhatsApp Us".
- No logo file (text logo), no photos, no videos. All visuals are inline SVG (about 200 across the site). `og-image.jpg` is referenced but the file does not exist.

## 3. Functionality inventory

| Feature | Current state | Finding |
|---|---|---|
| Booking form (index + contact) | Client-side validation only, then `setTimeout` shows "Booking request sent" | **Fake.** Nothing is sent or stored. Every enquiry today is lost. Highest-priority fix. |
| Mobile nav drawer | Works (hamburger, Esc closes) | Re-implement accessibly (focus trap) |
| Stats counters, scroll reveals, tilt, magnetic buttons, FAQ accordion | GSAP | Replace with Motion; drop tilt/magnetic on touch devices |
| Floating WhatsApp button | Present | Keep |
| Links | `tel:`, `wa.me/917676400900`, `mailto:`, Instagram, Google Maps | Keep all. 14 links are `href="#"` placeholders. |
| Analytics / pixels / consent | None | Add, consent-gated |

## 4. SEO state

- Canonical host in the HTML is `prakashservicecenter.in`. The email domain is `prakashservice.in`. **Inconsistent; needs the owner's decision.** The brief says "Website Domain: NONE".
- Full Open Graph and Twitter tags exist on `index.html` only. The other 5 pages have title, description and canonical only.
- JSON-LD exists on `index.html` only (2 blocks). The other pages have none.
- No `robots.txt`, `sitemap.xml`, favicon, 404 page or redirects.
- URLs end in `.html`. Next.js will serve clean URLs, so `301` redirects from every old `.html` URL are required: `/services.html` → `/services`, and the same for the other 4.
- Blog has no individual article pages, so there is nothing to rank yet.

## 5. Responsive, performance and accessibility findings

- CSS has breakpoints, but the mobile layout is the desktop layout reflowed. It needs the dedicated mobile pass described in the brief.
- 69 inline SVGs on the home page inflate the HTML to 82 KB. 79 inline `style=` attributes in blog, contact and why-us.
- GSAP and ScrollTrigger (about 100 KB) load on every page, and one page uses a different CDN (jsDelivr).
- `backdrop-filter` and hover tilt exist; both are costly on low-end Android.
- Accessibility is partly good (landmarks, `aria-labelledby`, `aria-describedby` on fields). Still to check: contrast of `#0EA5E9` text on white (about 2.8:1, fails AA for body text), focus traps, reduced motion.

## 6. Content-integrity risks (need owner confirmation before launch)

`CLIENT_BRIEF.md` states the contact data is **placeholder, copied from iFix India**:
- Phone `+91 7676 400 900`, address (Kalyan Nagar, Bengaluru 560043), email `support@prakashservice.in`.
- The three testimonials are "placeholder reviews".
- Stats ("1,000,000+ repaired", "10,000+ reviews", "60+ technicians", "4.8 stars") come from the iFix India reference and are not verified for Prakash.
- Prices other than screen replacement are "estimated".
- Warranty is stated inconsistently ("30-day" on why-us, generic elsewhere).

The migration will preserve all of this exactly as written, and the admin panel makes each item editable. I will not invent or alter business facts. Publishing unverified numbers and reviews is the owner's decision. Fake testimonials and unverifiable claims also carry legal and advertising risk in India.

## 7. Backend and hosting

None found. No `.env`, no server code, no hosting config in the repo. Supabase is therefore introduced as specified.

Environment findings that affect testing: Node and npm are installed. **Docker, Supabase CLI and `psql` are not.** A local Supabase stack cannot be run here, so database behaviour must be verified another way (see the test strategy in `02-SPEC.md`).

The user-level MCP config contains an n8n bearer token for `n8n.ifixindia.in`. That is a different business's n8n instance. I will not use it for this project, and the token should be rotated if it is not yours.
