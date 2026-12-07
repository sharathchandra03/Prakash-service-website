import "server-only";
import { query, queryOne } from "@/lib/db";
import { getSettings } from "@/cms/public";
import { siteUrl } from "@/lib/seo";
import type { PostData, PostSeo } from "@/components/admin/editor/post-editor";

export async function editorOptions(canPublish: boolean) {
  const [categories, authors, tags, pages, settings] = await Promise.all([
    query<{ id: string; name: string }>("select id,name from blog_categories order by name"),
    query<{ id: string; name: string }>("select id,name from authors order by name"),
    query<{ name: string }>("select name from blog_tags order by name"),
    query<{ title: string; path: string }>("select title,path from pages where status='published' order by position"),
    getSettings(),
  ]);
  const posts = await query<{ title: string; slug: string }>("select title,slug from blog_posts where deleted_at is null and status='published' order by published_at desc limit 50");
  return {
    categories, authors, tags: tags.map((t) => t.name), canPublish, siteUrl: siteUrl(settings),
    internalLinks: [...pages.map((p) => ({ label: p.title.replace(/ Page$/, ""), href: p.path })), ...posts.map((p) => ({ label: `Blog: ${p.title}`, href: `/blog/${p.slug}` }))],
  };
}
const EMPTY_SEO: PostSeo = { title: "", description: "", focusKeyword: "", canonical: "", ogTitle: "", ogDescription: "", ogImage: "", noindex: false };

export async function loadPost(id: string): Promise<{ data: PostData; created_by: string | null; recovered: { at: string; title: string; excerpt: string; json: unknown; html: string } | null } | null> {
  const p = await queryOne<{ id: string; title: string; slug: string; excerpt: string; content_json: unknown; content_html: string; status: string; scheduled_at: Date | null; published_at: Date | null; category_id: string | null; author_id: string | null; featured: boolean; featured_media_id: string | null; featured_alt: string; seo: Partial<PostSeo>; created_by: string | null; updated_at: Date }>(
    "select * from blog_posts where id=$1 and deleted_at is null", [id]);
  if (!p) return null;
  const tags = await query<{ name: string }>("select t.name from blog_post_tags pt join blog_tags t on t.id=pt.tag_id where pt.post_id=$1 order by t.name", [id]);
  const auto = await queryOne<{ title: string; excerpt: string; content_json: unknown; content_html: string; created_at: Date }>("select title,excerpt,content_json,content_html,created_at from blog_revisions where post_id=$1 and reason='autosave' and created_at > $2 order by created_at desc limit 1", [id, p.updated_at]);
  return {
    created_by: p.created_by,
    recovered: auto ? { at: new Date(auto.created_at).toISOString(), title: auto.title, excerpt: auto.excerpt, json: auto.content_json, html: auto.content_html } : null,
    data: {
      id: p.id, title: p.title, slug: p.slug, excerpt: p.excerpt, contentJson: p.content_json, contentHtml: p.content_html, status: p.status,
      scheduledAt: p.scheduled_at ? new Date(p.scheduled_at).toISOString() : null, publishedAt: p.published_at ? new Date(p.published_at).toISOString() : null,
      categoryId: p.category_id, authorId: p.author_id, tags: tags.map((t) => t.name), featured: p.featured, featuredMediaId: p.featured_media_id, featuredAlt: p.featured_alt,
      seo: { ...EMPTY_SEO, ...p.seo },
    },
  };
}
export const blankPost = (authorId: string | null): PostData => ({ id: null, title: "", slug: "", excerpt: "", contentJson: null, contentHtml: "", status: "draft", scheduledAt: null, publishedAt: null, categoryId: null, authorId, tags: [], featured: false, featuredMediaId: null, featuredAlt: "", seo: EMPTY_SEO });
