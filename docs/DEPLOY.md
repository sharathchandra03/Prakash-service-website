# Deployment

Nothing is deployed for you. These are the steps when you decide to go live.

## What you need
1. A PostgreSQL database (any provider).
2. A Node host: Render or Vercel both work.
3. Your domain name.

## Option A: Render (simplest, one place)
1. Create a **PostgreSQL** instance on Render. Copy its *Internal Database URL*.
2. Create a **Web Service** from this repository. Build command: `npm ci && npm run build`. Start command: `npm start`.
3. Environment variables: `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `IP_HASH_SALT`, `CRON_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (and SMTP if wanted).
4. One-time: open the service **Shell** and run `npm run db:seed`. Then remove `ADMIN_PASSWORD` from the environment.
5. Scheduled posts: create a Render **Cron Job** every 10 minutes: `curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://YOUR-DOMAIN/api/cron/publish`.
6. Add your custom domain in Render. HTTPS is automatic.

Note: Render's free web service sleeps when idle; use a paid instance for a business site.

## Option B: Vercel + Neon (or Vercel Postgres)
1. Create the database, copy the connection string.
2. Import the repository in Vercel. Set the same environment variables.
3. Run `DATABASE_URL=... ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run db:seed` once from your computer.
4. Scheduled posts: add to `vercel.json`
   ```json
   { "crons": [{ "path": "/api/cron/publish", "schedule": "*/10 * * * *" }] }
   ```
   Vercel sends the `CRON_SECRET` as a bearer token automatically.
5. Add your domain.

Media files are stored in the database, so they work on both hosts. For very large libraries (many GB) move to object storage later.

## Scheduled publishing, precisely
A scheduled post is shown to visitors by the database clock, so it appears on the first request after its time (within a minute) even if the cron has not run. The cron job only updates the admin status label and clears caches. If you skip the cron, posts still go live; they just keep the label "scheduled" in the admin until you open them.

## Launch checklist
- [ ] Replace placeholder contact details, testimonials, statistics (Admin).
- [ ] Settings > Default SEO: set the real website address and share image.
- [ ] Upload a logo and favicon (Settings > Company).
- [ ] Add analytics IDs (Settings > Analytics). Leave consent on.
- [ ] Review the 6 imported blog posts. They contain only the original card summaries and are set to *noindex* until you write full articles.
- [ ] Send a test enquiry; confirm it appears in Admin > Enquiries (and email/webhook if configured).
- [ ] Submit `/sitemap.xml` in Google Search Console.
- [ ] Take a database backup (see `docs/BACKUP.md`).
- [ ] Rotate any credentials that were shared in chat or committed anywhere.
