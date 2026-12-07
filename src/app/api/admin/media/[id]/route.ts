import { NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/lib/db";
import { currentUser, logActivity } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { sameOrigin } from "@/lib/request";
import { mediaUsage, processUpload } from "@/lib/media";
import { revalidateTag } from "next/cache";
import { CMS_TAG } from "@/cms/public";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f-]{36}$/i;

async function guard(req: Request, id: string, perm: "media.upload" | "media.manage") {
  const u = await currentUser();
  if (!u || !can(u.role, perm)) return { err: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) } as const;
  if (!sameOrigin(req) || !UUID.test(id)) return { err: NextResponse.json({ error: "Forbidden" }, { status: 403 }) } as const;
  return { u } as const;
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await currentUser();
  if (!u || !can(u.role, "media.upload") || !UUID.test(id)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ usage: await mediaUsage(id) });
}

const patch = z.object({ title: z.string().max(150), alt: z.string().max(300), caption: z.string().max(400), folder: z.string().max(60) });
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = await guard(req, id, "media.upload");
  if ("err" in g) return g.err;
  const p = patch.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Invalid data" }, { status: 422 });
  const row = await queryOne("update media_assets set title=$2, alt=$3, caption=$4, folder=$5, updated_at=now() where id=$1 and deleted_at is null returning id", [id, p.data.title, p.data.alt, p.data.caption, p.data.folder.trim()]);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await logActivity(g.u, "media_update", "media", id, `Edited media details: ${p.data.title}`);
  return NextResponse.json({ ok: true });
}

/** Replace the file but keep the same URL, so every page using it updates automatically. */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = await guard(req, id, "media.manage");
  if ("err" in g) return g.err;
  const f = (await req.formData().catch(() => null))?.get("file");
  if (!(f instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  try {
    const proc = await processUpload(Buffer.from(await f.arrayBuffer()));
    await query("update media_assets set data=$2, mime=$3, size=$4, width=$5, height=$6, filename=$7, version=version+1, updated_at=now() where id=$1 and deleted_at is null",
      [id, proc.data, proc.mime, proc.data.length, proc.width, proc.height, f.name.replace(/[^\w.\- ]/g, "_").slice(0, 150)]);
    revalidateTag(CMS_TAG);
    await logActivity(g.u, "media_replace", "media", id, `Replaced file ${f.name}`);
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 422 }); }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = await guard(req, id, "media.manage");
  if ("err" in g) return g.err;
  const usage = await mediaUsage(id);
  if (usage.length) return NextResponse.json({ error: "This file is in use and cannot be deleted. Replace it where it is used first.", usage }, { status: 409 });
  await query("update media_assets set deleted_at=now() where id=$1", [id]);
  await logActivity(g.u, "media_delete", "media", id, "Deleted media file");
  return NextResponse.json({ ok: true });
}
