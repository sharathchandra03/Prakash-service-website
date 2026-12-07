import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { currentUser, logActivity } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";
/** Full content backup as JSON (pages, sections, settings, menus, posts, taxonomy, redirects). Super Admin only. No password hashes or media binaries. */
export async function GET() {
  const u = await currentUser();
  if (!u || !can(u.role, "users.manage")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [pages, sections, settings, nav, posts, cats, tags, postTags, authors, redirects, media] = await Promise.all([
    query("select * from pages order by position"),
    query("select * from page_sections order by page_id, position"),
    query("select key, value from site_settings"),
    query("select * from nav_items order by menu, position"),
    query("select id,slug,title,excerpt,content_json,content_html,status,scheduled_at,published_at,featured,author_id,category_id,featured_media_id,featured_alt,seo,created_at,updated_at,deleted_at from blog_posts"),
    query("select * from blog_categories"), query("select * from blog_tags"), query("select * from blog_post_tags"),
    query("select * from authors"), query("select * from redirects"),
    query("select id,filename,mime,size,width,height,title,alt,caption,folder,created_at from media_assets where deleted_at is null"),
  ]);
  await logActivity(u, "content_export", "site", "", "downloaded a full content backup");
  const body = JSON.stringify({ exportedAt: new Date().toISOString(), version: 1, pages, sections, settings, nav, posts, categories: cats, tags, postTags, authors, redirects, media }, null, 2);
  return new NextResponse(body, { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="prakash-content-${new Date().toISOString().slice(0, 10)}.json"`, "Cache-Control": "no-store" } });
}
