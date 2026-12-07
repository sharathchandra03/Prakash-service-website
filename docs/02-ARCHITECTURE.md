# Architecture (as built)

> The original plan used Supabase. The owner decided against it, so the app uses plain PostgreSQL through `DATABASE_URL`, its own session login, and keeps media in the database. Consequences are listed in `SECURITY.md`.

```
Browser
  └─ Next.js 15 (App Router, Node runtime) on Render / Vercel / any Node host
       ├─ Public site   server components, data cached 60 s and cleared on publish (tag "cms")
       ├─ /admin        session-checked layout + permission checks in every action
       ├─ /api          enquiries, media, exports, cron/publish
       └─ PostgreSQL    (embedded PGlite in development)
```

## Content model
- **Section registry** (`src/cms/sections.ts`): 16 section types. Each is a list of typed fields with labels, help text and "shows as" tags. That one definition produces the admin form, the server-side Zod validation and the default content. Public components in `src/components/sections` render the saved JSON, so editor and site cannot drift apart.
- **Pages** (`pages`, `page_sections`): each section row keeps `draft` and `published` JSON, plus enabled/position for both. Publish copies draft to published in one transaction, deletes removed sections, writes a snapshot to `content_versions` (last 30 kept) and clears the cache. Visitors only ever read `published`.
- **Settings** (`site_settings`), **menus** (`nav_items`, one level of dropdown), **redirects**: live when saved; every change is written to `activity_logs`.
- **Text tokens**: `{{phone}}`, `{{phone_tel}}`, `{{whatsapp}}`, `{{email}}`, `{{company}}`, `{{map_url}}`, `{{hours}}`, `{{year}}` inside any content are replaced from Settings at render time.
- **Blog** (`blog_posts` + categories, tags, authors, revisions): content is sanitised on save (`sanitize-html` allow-list) and only the sanitised HTML is rendered. Visibility is decided by the database clock (`status` published or scheduled-and-due, not deleted), so scheduled publishing does not depend on a cron job being punctual. Cached blog reads include the current minute in their key.
- **Media** (`media_assets`): bytes stored in `bytea`, validated by content sniffing, images re-encoded, served from `/media/:id?w=` as resized WebP with ETag caching. Usage is searched in pages, posts, settings and authors before a delete.
- **Enquiries**: validated by the same Zod schema in browser and server; stored with campaign parameters and a salted IP hash; optional webhook and SMTP email run after the row is saved and never block the customer.

## Database
Single migration `src/db/migrations/001_init.sql` (20 tables). Foreign keys with explicit `on delete` rules, CHECK constraints for roles/statuses, unique slugs and case-insensitive unique emails, indexes on status/date/search (GIN full-text on posts). New changes go in new numbered `.sql` files; `npm run db:migrate` applies each once.

## Security and caching, in one paragraph
Middleware sets a per-request nonce CSP and gates `/admin` by cookie presence; the real session and role checks are in `requireUser/requirePerm` (`src/lib/auth`). All SQL is parameterised. Public data goes through `unstable_cache` tagged `cms` with a 60 s revalidate; any publish or settings save calls `revalidateTag("cms")` so changes appear immediately.

## Design system
Tokens are CSS variables in `src/app/globals.css` (`@theme`): brand sky `#0EA5E9`, deep blue `#0369A1` (used for all text-on-colour), ink `#0B1B2B`, surface greys, radii, shadows, easing curves. Fonts: Bricolage Grotesque (display) and Plus Jakarta Sans (body) via `next/font`. Components: double-bezel cards, button-in-button CTAs, 48 px touch targets, one `.container-x` width. Motion uses transform and opacity only, runs once, honours `prefers-reduced-motion`, and hero text is never hidden (keeps LCP fast).

## Routes
Public: `/`, `/services`, `/how-it-works`, `/why-us`, `/contact`, `/blog`, `/blog/[slug]`, `/blog/category/[slug]`, `/blog/tag/[slug]`, `/sitemap.xml`, `/robots.txt`, custom 404. The old `*.html` addresses redirect permanently (308, treated as 301 by Google); more can be added in Admin > Redirects.
Admin: `/admin` (dashboard), `pages`, `blog` (+`new`, `[id]`, `taxonomy`), `media`, `navigation`, `enquiries`, `seo`, `redirects`, `activity`, `users`, `settings`; `/preview/[pageId]` for draft previews.
