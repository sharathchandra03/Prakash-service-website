import { tx } from "@/lib/db";
import { PAGES, SETTINGS, NAV, BLOG_SEED } from "./seed-data";
import { validateSection } from "./sections";

/** Loads the migrated website content. Safe to re-run: does nothing if pages already exist. */
export async function seedContent(): Promise<{ seeded: boolean; pages: number; sections: number; posts: number }> {
  return tx(async (q) => {
    const existing = await q.query<{ n: number }>("select count(*)::int n from pages");
    if (existing[0].n > 0) return { seeded: false, pages: 0, sections: 0, posts: 0 };

    let sections = 0;
    for (const [i, p] of PAGES.entries()) {
      const seo = JSON.stringify({ title: p.seo.title, description: p.seo.description, canonical: "", noindex: false, ogTitle: "", ogDescription: "", ogImage: "" });
      const [page] = await q.query<{ id: string }>(
        `insert into pages (slug, path, title, legacy_path, status, seo_draft, seo_published, position, published_at)
         values ($1,$2,$3,$4,'published',$5::jsonb,$5::jsonb,$6, now()) returning id`,
        [p.slug, p.path, p.title, p.legacy, seo, i],
      );
      for (const [pos, s] of p.sections.entries()) {
        const v = validateSection(s.type, s.content);
        if (!v.success) throw new Error(`Seed content invalid in ${p.slug}/${s.label}: ${v.error.message}`);
        const json = JSON.stringify(v.data);
        await q.query(
          `insert into page_sections (page_id, type, label, position, position_published, enabled, enabled_published, draft, published)
           values ($1,$2,$3,$4,$4,true,true,$5::jsonb,$5::jsonb)`,
          [page.id, s.type, s.label, pos, json],
        );
        sections++;
      }
    }

    for (const [key, value] of Object.entries(SETTINGS)) {
      await q.query("insert into site_settings (key, value) values ($1,$2::jsonb)", [key, JSON.stringify(value)]);
    }
    for (const [menu, items] of Object.entries(NAV)) {
      for (const [pos, [label, href]] of items.entries()) {
        await q.query("insert into nav_items (menu, label, href, position) values ($1,$2,$3,$4)", [menu, label, href, pos]);
      }
    }

    const [author] = await q.query<{ id: string }>(
      "insert into authors (name, slug, bio) values ($1,$2,$3) returning id",
      ["Prakash Service Team", "prakash-service-team", "Technicians at Prakash Service Center, Bangalore."],
    );
    const cats = new Map<string, string>();
    for (const b of BLOG_SEED) {
      if (!cats.has(b.category)) {
        const slug = b.category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        const [c] = await q.query<{ id: string }>("insert into blog_categories (name, slug) values ($1,$2) returning id", [b.category, slug]);
        cats.set(b.category, c.id);
      }
      const html = `<p>${b.excerpt.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>`;
      // Only the original card summary exists, so these start noindex until full articles are written.
      await q.query(
        `insert into blog_posts (slug,title,excerpt,content_html,status,published_at,author_id,category_id,reading_minutes,seo,featured)
         values ($1,$2,$3,$4,'published',$5,$6,$7,$8,$9::jsonb,$10)`,
        [b.slug, b.title, b.excerpt, html, b.date, author.id, cats.get(b.category), b.minutes, JSON.stringify({ noindex: true }), b === BLOG_SEED[0]],
      );
    }
    return { seeded: true, pages: PAGES.length, sections, posts: BLOG_SEED.length };
  });
}
