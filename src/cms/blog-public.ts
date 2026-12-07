import "server-only";
import { unstable_cache } from "next/cache";
import { query, queryOne } from "@/lib/db";
import { CMS_TAG } from "./public";

import { LIVE } from "./blog-sql";
export { LIVE };

export interface PostCard {
  id: string; slug: string; title: string; excerpt: string; date: string; minutes: number; featured: boolean;
  category: { name: string; slug: string } | null; author: string; imageId: string | null; imageAlt: string;
}
const CARD = `p.id, p.slug, p.title, p.excerpt, coalesce(p.published_at, p.scheduled_at) as date, p.reading_minutes as minutes, p.featured,
  c.name as category_name, c.slug as category_slug, a.name as author, p.featured_media_id as image_id, p.featured_alt as image_alt`;
const JOINS = `from blog_posts p left join blog_categories c on c.id=p.category_id left join authors a on a.id=p.author_id`;

type CardRow = { id: string; slug: string; title: string; excerpt: string; date: Date; minutes: number; featured: boolean; category_name: string | null; category_slug: string | null; author: string | null; image_id: string | null; image_alt: string };
const toCard = (r: CardRow): PostCard => ({
  id: r.id, slug: r.slug, title: r.title, excerpt: r.excerpt, date: new Date(r.date).toISOString(), minutes: r.minutes, featured: r.featured,
  category: r.category_name ? { name: r.category_name, slug: r.category_slug! } : null, author: r.author ?? "", imageId: r.image_id, imageAlt: r.image_alt,
});

export interface ListOpts { q?: string; category?: string; tag?: string; page?: number; perPage?: number }

const _listPosts = unstable_cache(
  async (o: ListOpts, _b: number): Promise<{ posts: PostCard[]; total: number; page: number; pages: number }> => {
    const perPage = Math.min(Math.max(o.perPage ?? 9, 1), 50);
    const page = Math.max(o.page ?? 1, 1);
    const where: string[] = [LIVE];
    const params: unknown[] = [];
    if (o.q) { params.push(o.q.slice(0, 100)); where.push(`(p.search @@ websearch_to_tsquery('english', $${params.length}) or p.title ilike '%' || $${params.length} || '%')`); }
    if (o.category) { params.push(o.category); where.push(`c.slug = $${params.length}`); }
    if (o.tag) { params.push(o.tag); where.push(`exists (select 1 from blog_post_tags pt join blog_tags t on t.id=pt.tag_id where pt.post_id=p.id and t.slug=$${params.length})`); }
    const w = where.join(" and ");
    const [{ n }] = await query<{ n: number }>(`select count(*)::int n ${JOINS} where ${w}`, params);
    const rows = await query<CardRow>(
      `select ${CARD} ${JOINS} where ${w} order by p.featured desc, coalesce(p.published_at,p.scheduled_at) desc limit ${perPage} offset ${(page - 1) * perPage}`,
      params,
    );
    return { posts: rows.map(toCard), total: n, page, pages: Math.max(1, Math.ceil(n / perPage)) };
  },
  ["blog-list"],
  { tags: [CMS_TAG], revalidate: 60 },
);

const _listCategories = unstable_cache(
  async (_b: number) =>
    query<{ name: string; slug: string; count: number }>(
      `select c.name, c.slug, count(p.id)::int as count from blog_categories c join blog_posts p on p.category_id=c.id and ${LIVE} group by c.id order by c.name`,
    ),
  ["blog-cats"],
  { tags: [CMS_TAG], revalidate: 60 },
);

export interface Post extends PostCard {
  html: string; updatedAt: string; tags: { name: string; slug: string }[]; seo: Record<string, unknown>; authorBio: string; authorSlug: string;
}
const _getPost = unstable_cache(
  async (slug: string, _b: number): Promise<Post | null> => {
    const r = await queryOne<CardRow & { content_html: string; updated_at: Date; seo: Record<string, unknown>; author_bio: string | null; author_slug: string | null }>(
      `select ${CARD}, p.content_html, p.updated_at, p.seo, a.bio as author_bio, a.slug as author_slug ${JOINS} where p.slug=$1 and ${LIVE}`,
      [slug],
    );
    if (!r) return null;
    const tags = await query<{ name: string; slug: string }>(
      "select t.name, t.slug from blog_post_tags pt join blog_tags t on t.id=pt.tag_id where pt.post_id=$1 order by t.name",
      [r.id],
    );
    return { ...toCard(r), html: r.content_html, updatedAt: new Date(r.updated_at).toISOString(), tags, seo: r.seo ?? {}, authorBio: r.author_bio ?? "", authorSlug: r.author_slug ?? "" };
  },
  ["blog-post"],
  { tags: [CMS_TAG], revalidate: 60 },
);

const _relatedPosts = unstable_cache(
  async (id: string, categorySlug: string | null, _b: number): Promise<PostCard[]> => {
    const rows = await query<CardRow>(
      `select ${CARD} ${JOINS} where ${LIVE} and p.id <> $1
       order by (c.slug is not distinct from $2) desc, coalesce(p.published_at,p.scheduled_at) desc limit 3`,
      [id, categorySlug],
    );
    return rows.map(toCard);
  },
  ["blog-related"],
  { tags: [CMS_TAG], revalidate: 60 },
);

const _allPostSlugs = unstable_cache(
  async (_b: number) => query<{ slug: string; updated_at: string; noindex: boolean }>(`select p.slug, p.updated_at, coalesce((p.seo->>'noindex')::boolean,false) as noindex ${JOINS} where ${LIVE}`),
  ["blog-slugs"],
  { tags: [CMS_TAG], revalidate: 60 },
);

/**
 * Every cached read includes the current minute in its key. A scheduled post therefore appears (and an expired one disappears)
 * on the first request after its time, with no stale-while-revalidate delay. Tag revalidation on publish still clears everything instantly.
 */
const bucket = () => Math.floor(Date.now() / 60000);
const noDb = () => process.env.NODE_ENV === "production" && !process.env.DATABASE_URL && process.env.ALLOW_EMBEDDED_DB !== "1";
export const listPosts = (o: ListOpts) =>
  noDb() ? Promise.resolve({ posts: [] as PostCard[], total: 0, page: 1, pages: 1 }) : _listPosts(o, bucket());
export const listCategories = () => (noDb() ? Promise.resolve([] as { name: string; slug: string; count: number }[]) : _listCategories(bucket()));
export const getPost = (slug: string) => (noDb() ? Promise.resolve(null) : _getPost(slug, bucket()));
export const relatedPosts = (id: string, categorySlug: string | null) =>
  noDb() ? Promise.resolve([] as PostCard[]) : _relatedPosts(id, categorySlug, bucket());
export const allPostSlugs = () => (noDb() ? Promise.resolve([] as Awaited<ReturnType<typeof _allPostSlugs>>) : _allPostSlugs(bucket()));
