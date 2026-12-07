# Prakash Service Center: website, CMS and admin

Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS 4 + Motion. Content lives in PostgreSQL and is edited from `/admin`. This replaces the original static site in `../Service website` (left untouched).

## Quick start (no database install needed)

```bash
npm install
cp .env.example .env.local        # optional in development
npm run db:seed                   # creates ./.data/pglite, loads the migrated content, creates the first admin
npm run dev                       # http://localhost:3000   admin: /admin
```

`db:seed` prints the admin email and, if `ADMIN_PASSWORD` is not set, a random password once. Change it after signing in (Admin > Users).

In development the database is an embedded PostgreSQL (PGlite) in `./.data/pglite`. Stop `npm run dev` before running `db:*` commands, because only one process may open that folder. Production must use a real PostgreSQL through `DATABASE_URL` (see `docs/DEPLOY.md`).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Develop, build, serve |
| `npm run db:migrate` | Apply new SQL files from `src/db/migrations` |
| `npm run db:seed` | Migrate, load the original website content once, create the first admin |
| `npm run db:reset` | Development only: wipe and re-seed the embedded database |
| `npm test` | 80 unit and database tests (Vitest) |
| `npm run typecheck`, `npm run lint` | TypeScript and ESLint |
| `node e2e/<script>.mjs` | Browser tests (see `docs/TEST-REPORT.md`) |

## Where things are

```
src/app/(site)        public pages (CMS-driven), blog routes, 404
src/app/admin         admin panel (login, dashboard, pages, blog, media, navigation, enquiries, SEO, redirects, users, activity, settings)
src/app/api           enquiries, media, exports, cron/publish
src/cms               section registry (one definition drives the admin form, validation and defaults), settings, seed data, server actions
src/components        sections/ (public), ui/, motion/, site/ (header, footer), admin/ (editors)
src/db/migrations     SQL schema
src/lib               db, auth, html sanitiser, SEO checks, paste cleaner, media processing
docs/                 audit, architecture, setup, deploy, admin guide, backup, security, test report
```

## How content editing is wired

Every page is an ordered list of sections. Each section type is declared once in `src/cms/sections.ts` (fields, labels, help text, where it shows). The admin renders its form from that declaration, the server validates saves with it, and the public component for that type renders the saved content. Adding a section type means adding one definition and one component, so an admin control can never be disconnected from the site.

Page edits are saved as drafts and go live only on **Publish** (a version snapshot is stored each time). Settings, menus and redirects go live when saved.
