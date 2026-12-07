# Task tracker (final status)

Legend: [x] built and verified (see TEST-REPORT.md), [~] built, partly verified, [ ] not done.

## Phases
- [x] 1 Audit and planning (`01-AUDIT.md`, `02-ARCHITECTURE.md`)
- [x] 2 Architecture and design system (tokens in `globals.css`, button/card/field components, motion primitives)
- [x] 3 React migration and redesign (6 pages, header with dropdowns, footer, floating WhatsApp, 404)
- [x] 4 Mobile experience and animations (drawer, sticky call/WhatsApp/book bar, swipe carousels, reduced-motion support; 0 overflow at 320–1920)
- [x] 5 Database and content migration (SQL migrations, verbatim seed with automated checks)
- [x] 6 CMS and admin (dashboard, pages with draft/publish/versions/reorder/enable, navigation, settings, redirects, users, activity log, SEO manager, enquiries)
- [x] 7 Blog, editor and media (Tiptap editor, paste cleaning, revisions, autosave, scheduling, taxonomy, media library)
- [~] 8 SEO, analytics, security, performance (all built; analytics and email not tested against live accounts; mobile LCP target missed in Lighthouse simulation)
- [x] 9 Testing and handover docs

## Owner decisions still open (the site works without them)
1. Real phone, address, email, hours and domain (placeholders kept, editable in Admin > Settings).
2. Real testimonials and statistics (placeholders from another business kept, editable in Admin > Pages).
3. Hosting (Render or Vercel; steps in DEPLOY.md).
4. Where enquiry emails go (SMTP + address in Settings).
5. Full text for the six imported blog articles.
