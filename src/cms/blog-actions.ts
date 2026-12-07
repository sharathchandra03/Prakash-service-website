"use server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { query, queryOne, tx } from "@/lib/db";
import { logActivity, requireUser, requirePerm, type SessionUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { CMS_TAG } from "./public";
import { readingMinutes, sanitizeArticleHtml } from "@/lib/html";
import { isSafeHref } from "@/lib/safe-url";
import { slugify } from "@/lib/utils";

const bump = () => revalidateTag(CMS_TAG);
export type Intent = "draft" | "publish" | "schedule" | "unpublish" | "archive";
export type PostResult = { ok: true; id: string; slug: string; status: string; savedAt: string } | { ok: false; error: string; errors?: Record<string, string> };

const seoSchema = z.object({
  title: z.string().max(120).default(""), description: z.string().max(320).default(""), focusKeyword: z.string().max(100).default(""),
  canonical: z.string().max(300).refine((v) => v === "" || /^https?:\/\//i.test(v), "Use a full https:// address").default(""),
  ogTitle: z.string().max(120).default(""), ogDescription: z.string().max(320).default(""), ogImage: z.string().max(400).refine(isSafeHref).default(""), noindex: z.boolean().default(false),
});
const postSchema = z.object({
  id: z.string().uuid().nullable(), title: z.string().trim().min(1, "Add a title").max(200), slug: z.string().max(100),
  excerpt: z.string().max(400), contentJson: z.unknown(), contentHtml: z.string().max(2_000_000),
  categoryId: z.string().uuid().nullable(), tags: z.array(z.string().trim().min(1).max(40)).max(15), authorId: z.string().uuid().nullable(),
  featuredMediaId: z.string().uuid().nullable(), featuredAlt: z.string().max(300), featured: z.boolean(), seo: seoSchema,
  intent: z.enum(["draft", "publish", "schedule", "unpublish", "archive"]), scheduledAt: z.string().nullable(),
});

async function uniqueSlug(q: { query: typeof query }, base: string, selfId: string | null) {
  const root = slugify(base) || "post";
  for (let n = 0; n < 50; n++) {
    const s = n ? `${root}-${n + 1}` : root;
    const hit = await q.query<{ id: string }>("select id from blog_posts where slug=$1", [s]);
    if (!hit.length || hit[0].id === selfId) return s;
  }
  return `${root}-${Date.now()}`;
}
async function ownsOrManages(u: SessionUser, postId: string) {
  if (can(u.role, "blog.all")) return true;
  const r = await queryOne<{ created_by: string | null }>("select created_by from blog_posts where id=$1", [postId]);
  return r?.created_by === u.id;
}

export async function savePost(input: unknown): Promise<PostResult> {
  const user = await requirePerm("blog.write");
  const p = postSchema.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message, errors: Object.fromEntries(p.error.issues.map((i) => [i.path.join("."), i.message])) };
  const d = p.data;
  if (d.id && !(await ownsOrManages(user, d.id))) return { ok: false, error: "You can only edit your own posts." };

  const publishing = d.intent === "publish" || d.intent === "schedule" || d.intent === "unpublish" || d.intent === "archive";
  if (publishing && !can(user.role, "blog.publish")) return { ok: false, error: "Your role can save drafts but not publish. Ask an editor to publish." };
  let scheduled: Date | null = null;
  if (d.intent === "schedule") {
    scheduled = d.scheduledAt ? new Date(d.scheduledAt) : null;
    if (!scheduled || isNaN(+scheduled)) return { ok: false, error: "Choose a date and time to publish.", errors: { scheduledAt: "Required" } };
    if (+scheduled < Date.now() + 30_000) return { ok: false, error: "The scheduled time must be in the future.", errors: { scheduledAt: "Pick a future time" } };
  }

  const html = sanitizeArticleHtml(d.contentHtml);
  const minutes = readingMinutes(html);
  const status = d.intent === "draft" ? undefined : d.intent === "unpublish" ? "draft" : d.intent === "archive" ? "archived" : d.intent === "schedule" ? "scheduled" : "published";
  const seo = JSON.stringify(d.seo);

  const result = await tx(async (q) => {
    const slug = await uniqueSlug(q as never, d.slug || d.title, d.id);
    let id = d.id; let finalStatus: string;
    if (id) {
      const cur = await q.query<{ status: string; published_at: Date | null }>("select status, published_at from blog_posts where id=$1 for update", [id]);
      if (!cur.length) throw new Error("Post not found");
      finalStatus = status ?? cur[0].status;
      const publishedAt = finalStatus === "published" ? (cur[0].published_at ?? new Date()) : finalStatus === "scheduled" ? null : cur[0].published_at;
      await q.query(
        `update blog_posts set title=$2, slug=$3, excerpt=$4, content_json=$5::jsonb, content_html=$6, category_id=$7, author_id=$8, featured_media_id=$9, featured_alt=$10,
           featured=$11, seo=$12::jsonb, reading_minutes=$13, status=$14, scheduled_at=$15, published_at=$16, updated_at=now() where id=$1`,
        [id, d.title, slug, d.excerpt, JSON.stringify(d.contentJson ?? null), html, d.categoryId, d.authorId, d.featuredMediaId, d.featuredAlt, d.featured, seo, minutes, finalStatus, finalStatus === "scheduled" ? scheduled : null, publishedAt],
      );
    } else {
      finalStatus = status ?? "draft";
      const [row] = await q.query<{ id: string }>(
        `insert into blog_posts (title,slug,excerpt,content_json,content_html,category_id,author_id,featured_media_id,featured_alt,featured,seo,reading_minutes,status,scheduled_at,published_at,created_by)
         values ($1,$2,$3,$4::jsonb,$5,$6,$7,$8,$9,$10,$11::jsonb,$12,$13,$14,$15,$16) returning id`,
        [d.title, slug, d.excerpt, JSON.stringify(d.contentJson ?? null), html, d.categoryId, d.authorId, d.featuredMediaId, d.featuredAlt, d.featured, seo, minutes, finalStatus, scheduled, finalStatus === "published" ? new Date() : null, user.id],
      );
      id = row.id;
    }
    // Tags: create missing, replace links.
    await q.query("delete from blog_post_tags where post_id=$1", [id]);
    for (const name of [...new Set(d.tags)]) {
      const ts = slugify(name);
      if (!ts) continue;
      const [t] = await q.query<{ id: string }>("insert into blog_tags (name,slug) values ($1,$2) on conflict (slug) do update set name=blog_tags.name returning id", [name, ts]);
      await q.query("insert into blog_post_tags (post_id, tag_id) values ($1,$2) on conflict do nothing", [id, t.id]);
    }
    await q.query("insert into blog_revisions (post_id,title,excerpt,content_json,content_html,reason,created_by) values ($1,$2,$3,$4::jsonb,$5,$6,$7)", [id, d.title, d.excerpt, JSON.stringify(d.contentJson ?? null), html, d.intent, user.id]);
    await q.query("delete from blog_revisions where post_id=$1 and reason <> 'autosave' and id not in (select id from blog_revisions where post_id=$1 and reason <> 'autosave' order by created_at desc limit 50)", [id]);
    await q.query("delete from blog_revisions where post_id=$1 and reason='autosave'", [id]);
    return { id: id!, slug, status: finalStatus };
  });
  const verb = { draft: "saved draft of", publish: "published", schedule: "scheduled", unpublish: "unpublished", archive: "archived" }[d.intent];
  await logActivity(user, `post_${d.intent}`, "post", result.id, `${verb} “${d.title}”`);
  bump();
  return { ok: true, ...result, savedAt: new Date().toISOString() };
}

/** Autosave never touches the post itself, so a live article cannot change by accident. It stores a recoverable snapshot. */
export async function autosavePost(postId: string, data: { title: string; excerpt: string; contentJson: unknown; contentHtml: string }) {
  const user = await requirePerm("blog.write");
  if (!(await ownsOrManages(user, postId))) return { ok: false as const };
  const html = sanitizeArticleHtml(data.contentHtml.slice(0, 2_000_000));
  await query("delete from blog_revisions where post_id=$1 and reason='autosave'", [postId]);
  await query("insert into blog_revisions (post_id,title,excerpt,content_json,content_html,reason,created_by) values ($1,$2,$3,$4::jsonb,$5,'autosave',$6)", [postId, data.title.slice(0, 200), data.excerpt.slice(0, 400), JSON.stringify(data.contentJson ?? null), html, user.id]);
  return { ok: true as const, savedAt: new Date().toISOString() };
}

export async function listRevisions(postId: string) {
  const user = await requireUser();
  if (!(await ownsOrManages(user, postId))) return [];
  return query<{ id: string; reason: string; title: string; created_at: string; by: string | null }>(
    "select r.id, r.reason, r.title, r.created_at, u.email as by from blog_revisions r left join users u on u.id=r.created_by where r.post_id=$1 order by r.created_at desc limit 60", [postId]);
}
export async function getRevision(postId: string, revId: string) {
  const user = await requireUser();
  if (!(await ownsOrManages(user, postId))) return null;
  return queryOne<{ title: string; excerpt: string; content_json: unknown; content_html: string }>("select title, excerpt, content_json, content_html from blog_revisions where id=$1 and post_id=$2", [revId, postId]);
}

async function mutate(id: string, sql: string, params: unknown[], perm: "blog.publish" | "blog.delete" | "blog.write", action: string, summary: string) {
  const user = await requirePerm(perm);
  if (!(await ownsOrManages(user, id))) return { ok: false as const, error: "Not allowed" };
  await query(sql, [id, ...params]);
  await logActivity(user, action, "post", id, summary);
  bump();
  return { ok: true as const };
}
export const trashPost = async (id: string) => mutate(id, "update blog_posts set deleted_at=now() where id=$1", [], "blog.delete", "post_trash", "moved a post to trash");
export const restorePost = async (id: string) => mutate(id, "update blog_posts set deleted_at=null, status='draft', updated_at=now() where id=$1", [], "blog.delete", "post_restore", "restored a post from trash (as draft)");
export const setFeatured = async (id: string, v: boolean) => mutate(id, "update blog_posts set featured=$2 where id=$1", [v], "blog.publish", "post_feature", v ? "marked a post featured" : "removed featured flag");
export async function quickStatus(id: string, status: "draft" | "published" | "archived") {
  const sql = status === "published" ? "update blog_posts set status='published', scheduled_at=null, published_at=coalesce(published_at, now()), updated_at=now() where id=$1" : "update blog_posts set status=$2, updated_at=now() where id=$1";
  return mutate(id, sql, status === "published" ? [] : [status], "blog.publish", `post_${status}`, `set a post to ${status}`);
}
export async function permanentlyDeletePost(id: string) {
  const user = await requirePerm("users.manage");
  await query("delete from blog_posts where id=$1 and deleted_at is not null", [id]);
  await logActivity(user, "post_purge", "post", id, "permanently deleted a post");
  return { ok: true as const };
}
export async function duplicatePost(id: string) {
  const user = await requirePerm("blog.write");
  if (!(await ownsOrManages(user, id))) return { ok: false as const, error: "Not allowed" };
  const newId = await tx(async (q) => {
    const [o] = await q.query<{ title: string; excerpt: string; content_json: unknown; content_html: string; category_id: string | null; author_id: string | null; featured_media_id: string | null; featured_alt: string; seo: Record<string, unknown>; reading_minutes: number; slug: string }>("select * from blog_posts where id=$1", [id]);
    const slug = await uniqueSlug(q as never, o.slug + "-copy", null);
    const [n] = await q.query<{ id: string }>(
      `insert into blog_posts (title,slug,excerpt,content_json,content_html,category_id,author_id,featured_media_id,featured_alt,seo,reading_minutes,status,created_by)
       values ($1,$2,$3,$4::jsonb,$5,$6,$7,$8,$9,$10::jsonb,$11,'draft',$12) returning id`,
      [`${o.title} (copy)`, slug, o.excerpt, JSON.stringify(o.content_json), o.content_html, o.category_id, o.author_id, o.featured_media_id, o.featured_alt, JSON.stringify({ ...o.seo, canonical: "" }), o.reading_minutes, user.id]);
    await q.query("insert into blog_post_tags (post_id, tag_id) select $2, tag_id from blog_post_tags where post_id=$1", [id, n.id]);
    return n.id;
  });
  await logActivity(user, "post_duplicate", "post", newId, "duplicated a post");
  return { ok: true as const, id: newId };
}

/* ───────── Taxonomy and authors ───────── */
const nm = z.string().trim().min(1, "Name required").max(60);
export async function saveCategory(id: string | null, name: string, description: string) {
  const user = await requirePerm("blog.taxonomy");
  const n = nm.safeParse(name); if (!n.success) return { ok: false as const, error: n.error.issues[0].message };
  const slug = slugify(n.data);
  try {
    if (id) await query("update blog_categories set name=$2, slug=$3, description=$4 where id=$1", [id, n.data, slug, description.slice(0, 300)]);
    else await query("insert into blog_categories (name,slug,description) values ($1,$2,$3)", [n.data, slug, description.slice(0, 300)]);
  } catch { return { ok: false as const, error: "A category with that name already exists." }; }
  await logActivity(user, "category_save", "category", slug, `saved category ${n.data}`); bump();
  return { ok: true as const };
}
export async function deleteCategory(id: string) { const u = await requirePerm("blog.taxonomy"); await query("delete from blog_categories where id=$1", [id]); await logActivity(u, "category_delete", "category", id, "deleted a category"); bump(); return { ok: true as const }; }
export async function renameTag(id: string, name: string) {
  const u = await requirePerm("blog.taxonomy"); const n = nm.safeParse(name); if (!n.success) return { ok: false as const, error: n.error.issues[0].message };
  try { await query("update blog_tags set name=$2, slug=$3 where id=$1", [id, n.data, slugify(n.data)]); } catch { return { ok: false as const, error: "That tag already exists." }; }
  await logActivity(u, "tag_rename", "tag", id, `renamed tag to ${n.data}`); bump(); return { ok: true as const };
}
export async function deleteTag(id: string) { const u = await requirePerm("blog.taxonomy"); await query("delete from blog_tags where id=$1", [id]); await logActivity(u, "tag_delete", "tag", id, "deleted a tag"); bump(); return { ok: true as const }; }
export async function saveAuthor(id: string | null, name: string, bio: string) {
  const u = await requirePerm("blog.taxonomy"); const n = nm.safeParse(name); if (!n.success) return { ok: false as const, error: n.error.issues[0].message };
  const slug = slugify(n.data);
  try {
    if (id) await query("update authors set name=$2, slug=$3, bio=$4 where id=$1", [id, n.data, slug, bio.slice(0, 500)]);
    else await query("insert into authors (name,slug,bio) values ($1,$2,$3)", [n.data, slug, bio.slice(0, 500)]);
  } catch { return { ok: false as const, error: "An author with that name already exists." }; }
  await logActivity(u, "author_save", "author", slug, `saved author ${n.data}`); bump();
  return { ok: true as const };
}
export async function deleteAuthor(id: string) { const u = await requirePerm("blog.taxonomy"); await query("delete from authors where id=$1", [id]); await logActivity(u, "author_delete", "author", id, "deleted an author"); bump(); return { ok: true as const }; }
