import { beforeAll, describe, expect, it } from "vitest";
process.env.PGLITE_DIR = "memory://";

import { query } from "@/lib/db";
import { migrate } from "@/lib/db/migrate";
import { seedContent } from "@/cms/seed";
import { PAGES } from "@/cms/seed-data";
import { SECTIONS, validateSection, type SectionType } from "@/cms/sections";
import { rateLimit } from "@/lib/rate-limit";
import { LIVE } from "@/cms/blog-sql";

beforeAll(async () => {
  await migrate();
  await seedContent();
});

describe("migrations and seed", () => {
  it("creates every table and is idempotent", async () => {
    expect(await migrate()).toEqual([]);
    const t = await query<{ table_name: string }>("select table_name from information_schema.tables where table_schema='public'");
    for (const n of ["users", "sessions", "pages", "page_sections", "content_versions", "site_settings", "nav_items", "blog_posts", "blog_revisions", "blog_categories", "blog_tags", "blog_post_tags", "authors", "media_assets", "enquiries", "redirects", "activity_logs", "rate_limits", "password_resets"]) {
      expect(t.map((x) => x.table_name)).toContain(n);
    }
  });
  it("migrates all original pages and sections with no empty content", async () => {
    const pages = await query<{ n: number }>("select count(*)::int n from pages");
    expect(pages[0].n).toBe(6);
    const expected = PAGES.reduce((n, p) => n + p.sections.length, 0);
    const secs = await query<{ n: number }>("select count(*)::int n from page_sections where published is not null and draft = published");
    expect(secs[0].n).toBe(expected);
    const posts = await query<{ n: number }>("select count(*)::int n from blog_posts where status='published'");
    expect(posts[0].n).toBe(6);
    const nav = await query<{ n: number }>("select count(*)::int n from nav_items where menu='header'");
    expect(nav[0].n).toBe(5);
  });
  it("keeps original business data intact", async () => {
    const [row] = await query<{ value: { phoneDisplay: string; address: string } }>("select value from site_settings where key='contact'");
    expect(row.value.phoneDisplay).toBe("+91 7676 400 900");
    expect(row.value.address).toContain("Kalyan Nagar");
    const home = await query<{ published: { items: { title: string; price: string }[] } }>("select published from page_sections s join pages p on p.id=s.page_id where p.slug='home' and s.type='services_grid'");
    expect(home[0].published.items.map((i) => i.title)).toEqual(["iPhone Repair", "Android Repair", "MacBook Repair", "Laptop Repair", "iPad Repair", "iWatch Repair"]);
  });
  it("seeded content validates against the section schemas (what the admin form enforces)", () => {
    for (const p of PAGES) for (const s of p.sections) expect(validateSection(s.type, s.content).success, `${p.slug}/${s.label}`).toBe(true);
  });
  it("seeding twice does nothing", async () => {
    expect((await seedContent()).seeded).toBe(false);
  });
  it("every section type has fields with labels and help for non-technical editors", () => {
    for (const d of Object.values(SECTIONS)) { expect(d.label.length).toBeGreaterThan(2); expect(d.description.length).toBeGreaterThan(10); expect(d.fields.length).toBeGreaterThan(0); }
    expect(Object.keys(SECTIONS).length).toBe(16 satisfies number);
    const types = PAGES.flatMap((p) => p.sections.map((s) => s.type)) as SectionType[];
    types.forEach((t) => expect(SECTIONS[t]).toBeTruthy());
  });
});

describe("database constraints", () => {
  it("rejects invalid roles, statuses and scheduled posts without a date", async () => {
    await expect(query("insert into users (email,password_hash,role) values ('x@y.z','h','hacker')")).rejects.toThrow();
    await expect(query("insert into blog_posts (slug,title,status) values ('s1','t','live')")).rejects.toThrow();
    await expect(query("insert into blog_posts (slug,title,status) values ('s2','t','scheduled')")).rejects.toThrow();
  });
  it("enforces unique slugs and case-insensitive unique emails", async () => {
    await query("insert into users (email,password_hash,role) values ('A@Example.com','h','content_editor')");
    await expect(query("insert into users (email,password_hash,role) values ('a@example.com','h','content_editor')")).rejects.toThrow();
    await query("insert into blog_posts (slug,title) values ('dup','t')");
    await expect(query("insert into blog_posts (slug,title) values ('dup','t2')")).rejects.toThrow();
  });
  it("cascades: deleting a page removes its sections", async () => {
    const [p] = await query<{ id: string }>("insert into pages (slug,path,title) values ('tmp','/tmp','Tmp') returning id");
    await query("insert into page_sections (page_id,type,label,position,draft) values ($1,'cta_banner','x',0,'{}')", [p.id]);
    await query("delete from pages where id=$1", [p.id]);
    expect((await query("select 1 from page_sections where page_id=$1", [p.id])).length).toBe(0);
  });
});

describe("public visibility rule for blog posts", () => {
  it("shows published and due-scheduled posts only; hides drafts, future, archived and deleted", async () => {
    const ins = (slug: string, status: string, pub: string | null, sch: string | null, del = false) =>
      query("insert into blog_posts (slug,title,status,published_at,scheduled_at,deleted_at) values ($1,$1,$2,$3,$4,$5)", [slug, status, pub, sch, del ? new Date() : null]);
    const past = new Date(Date.now() - 3600_000).toISOString(), future = new Date(Date.now() + 3600_000).toISOString();
    await ins("v-published", "published", past, null);
    await ins("v-future-published", "published", future, null);
    await ins("v-draft", "draft", null, null);
    await ins("v-sched-due", "scheduled", null, past);
    await ins("v-sched-future", "scheduled", null, future);
    await ins("v-archived", "archived", past, null);
    await ins("v-deleted", "published", past, null, true);
    const rows = await query<{ slug: string }>(`select p.slug from blog_posts p where p.slug like 'v-%' and ${LIVE} order by slug`);
    expect(rows.map((r) => r.slug)).toEqual(["v-published", "v-sched-due"]);
  });
});

describe("rate limiter", () => {
  it("allows up to the limit then blocks, per key", async () => {
    const r = [] as boolean[];
    for (let i = 0; i < 7; i++) r.push(await rateLimit("t:one", 5, 600));
    expect(r).toEqual([true, true, true, true, true, false, false]);
    expect(await rateLimit("t:two", 5, 600)).toBe(true);
  });
  it("starts a fresh window after it expires", async () => {
    await query("insert into rate_limits (key, window_start, count) values ('t:old', now() - interval '2 hours', 99)");
    expect(await rateLimit("t:old", 5, 600)).toBe(true);
  });
});
