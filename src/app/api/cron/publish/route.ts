import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { revalidateTag } from "next/cache";
import { query } from "@/lib/db";
import { CMS_TAG } from "@/cms/public";

export const dynamic = "force-dynamic";

/**
 * Promotes due scheduled posts (status 'scheduled' -> 'published') and clears the cache.
 * Public pages already hide/show posts by their date, so a late run never shows content early or late;
 * this keeps the admin status labels and caches in step. Call every 5–15 minutes (see docs/DEPLOY.md).
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(given), b = Buffer.from(secret ?? "");
  if (!secret || a.length !== b.length || !crypto.timingSafeEqual(a, b)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await query<{ id: string }>("update blog_posts set status='published', published_at=scheduled_at, updated_at=now() where status='scheduled' and scheduled_at <= now() and deleted_at is null returning id");
  if (rows.length) await query("insert into activity_logs (action, entity, summary, meta) values ('post_scheduled_publish','post',$1,$2::jsonb)", [`published ${rows.length} scheduled post(s)`, JSON.stringify({ ids: rows.map((r) => r.id) })]);
  revalidateTag(CMS_TAG);
  return NextResponse.json({ published: rows.length });
}
