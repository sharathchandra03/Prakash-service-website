# Setup

## Requirements
Node.js 20.9 or newer. Nothing else for development.

## First run
1. `npm install`
2. `cp .env.example .env.local` and fill in what you need (everything is optional locally).
3. `npm run db:seed`
4. `npm run dev`, open http://localhost:3000 and http://localhost:3000/admin

## Environment variables
| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string. Empty in development (embedded database). **Required in production.** |
| `DATABASE_SSL` | Set `false` only if your database does not use SSL. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used once by `db:seed` to create the first Super Admin. Min 10 characters. Random password printed if empty. |
| `NEXT_PUBLIC_SITE_URL` | Final public address, e.g. `https://www.yourdomain.com`. Used for canonical links, sitemap, social tags. |
| `IP_HASH_SALT` | Long random string. Visitor IPs are stored only as a salted hash for spam protection. |
| `CRON_SECRET` | Secret for `/api/cron/publish` (scheduled posts). |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional. Email notification for new enquiries. Also set the notification address in Admin > Settings. |

Secrets live only in environment variables. They are never stored in the database or sent to the browser.

## Placeholder business details
The original site's phone number, address, email, testimonials and statistics were placeholders copied from another business (see `docs/01-AUDIT.md`). They were migrated unchanged. Replace them in Admin > Settings (contact details) and Admin > Pages (testimonials, statistics) before launch.

## Resetting a lost admin password
Another Super Admin can create a reset link in Admin > Users. If nobody can sign in: run `npm run db:seed` against an empty users table, or insert a user with `psql` using a bcrypt hash (see `src/lib/admin-bootstrap.ts`).
