# Security notes

## Implemented
- **Authentication**: email + password (bcrypt, cost 12). Random 256-bit session token in an `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookie; only a SHA-256 hash is stored, sessions expire after 7 days, disabled users lose access immediately.
- **Authorization**: three roles (Super Admin, Content Editor, Blog Author) mapped to permissions in `src/lib/auth/permissions.ts`. Every server action, API route and admin page re-checks the permission on the server. Middleware only filters out requests with no cookie.
- **Login protection**: rate limits per IP and per email, generic error message, constant-time-style response for unknown emails.
- **Password reset**: a Super Admin creates a single-use link valid for 1 hour (no email service required).
- **Rich text**: sanitised on the server with an allow-list before saving (`src/lib/html.ts`, covered by an XSS test corpus). Only sanitised HTML is rendered publicly. Embeds limited to YouTube and Vimeo.
- **Uploads**: type detected from file contents, not the browser's claim; images re-encoded (strips EXIF/GPS) and capped at 2560 px; SVG with scripts rejected and served with a sandbox CSP; 10 MB limit.
- **Forms**: validated on client and server (same Zod schema), honeypot, minimum-time check, 5 requests per 10 minutes per visitor, same-origin check, visitor IPs stored only as salted hashes.
- **Injection**: all SQL is parameterised. CSV export neutralises spreadsheet formulas.
- **Links** entered by editors must be `https://`, `http://`, `/path`, `#anchor`, `tel:` or `mailto:`.
- **Headers**: nonce-based Content-Security-Policy, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`. Admin and preview pages send `noindex` and `no-store`.
- **Secrets** are environment variables only. Nothing sensitive reaches the browser.
- **Audit log** records sign-ins, publishes, setting changes, user changes, exports and deletions.

## Differences from the original brief
- **No Supabase.** The owner chose not to use it, so there is no Row Level Security. Access control is enforced in application code instead (the app is the only client of the database). Never expose the database to the internet or give other services the credentials.
- Consent is a simple accept/decline banner; tracking scripts load only after Accept.

## Known limitations
- `npm audit` reports a PostCSS advisory bundled inside Next.js 15.5. It affects build-time processing of untrusted CSS, which this project does not do. The fix needs Next.js 16 (a major upgrade).
- No two-factor authentication yet.
- Password reset needs a Super Admin (no email-based self-service).
