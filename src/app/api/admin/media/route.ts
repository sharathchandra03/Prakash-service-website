import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { currentUser, logActivity } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { sameOrigin } from "@/lib/request";
import { processUpload } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COLS = "id, filename, mime, size, width, height, title, alt, caption, folder, version, created_at";

export async function GET(req: Request) {
  const u = await currentUser();
  if (!u || !can(u.role, "media.upload")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim().slice(0, 100) ?? "";
  const type = url.searchParams.get("type") ?? "";
  const folder = url.searchParams.get("folder");
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
  const per = 36;
  const where = ["deleted_at is null"]; const p: unknown[] = [];
  if (q) { p.push(q); where.push(`(title ilike '%'||$${p.length}||'%' or filename ilike '%'||$${p.length}||'%' or alt ilike '%'||$${p.length}||'%')`); }
  if (type === "image") where.push("mime like 'image/%'");
  if (type === "document") where.push("mime = 'application/pdf'");
  if (folder !== null && folder !== "") { p.push(folder); where.push(`folder = $${p.length}`); }
  const w = where.join(" and ");
  const [{ n }] = await query<{ n: number }>(`select count(*)::int n from media_assets where ${w}`, p);
  const items = await query(`select ${COLS} from media_assets where ${w} order by created_at desc limit ${per} offset ${(page - 1) * per}`, p);
  const folders = await query<{ folder: string }>("select distinct folder from media_assets where deleted_at is null and folder <> '' order by folder");
  return NextResponse.json({ items, total: n, pages: Math.max(1, Math.ceil(n / per)), folders: folders.map((f) => f.folder) });
}

export async function POST(req: Request) {
  const u = await currentUser();
  if (!u || !can(u.role, "media.upload")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const fd = await req.formData().catch(() => null);
  const files = (fd?.getAll("files") ?? []).filter((f): f is File => f instanceof File).slice(0, 10);
  if (!files.length) return NextResponse.json({ error: "No files received." }, { status: 400 });
  const folder = String(fd?.get("folder") ?? "").trim().slice(0, 60);
  const results: { name: string; ok: boolean; error?: string; item?: unknown }[] = [];
  for (const f of files) {
    try {
      const proc = await processUpload(Buffer.from(await f.arrayBuffer()));
      const title = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 120);
      const [row] = await query(
        `insert into media_assets (filename, mime, size, width, height, title, folder, data, created_by)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning ${COLS}`,
        [f.name.replace(/[^\w.\- ]/g, "_").slice(0, 150), proc.mime, proc.data.length, proc.width, proc.height, title, folder, proc.data, u.id],
      );
      await logActivity(u, "media_upload", "media", (row as { id: string }).id, `Uploaded ${f.name}`);
      results.push({ name: f.name, ok: true, item: row });
    } catch (e) {
      results.push({ name: f.name, ok: false, error: (e as Error).message });
    }
  }
  return NextResponse.json({ results });
}
