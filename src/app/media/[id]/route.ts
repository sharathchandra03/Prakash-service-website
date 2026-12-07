import { NextResponse } from "next/server";
import sharp from "sharp";
import { queryOne } from "@/lib/db";

export const runtime = "nodejs";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WIDTHS = [160, 320, 480, 640, 828, 1080, 1440, 1920];
const cache = new Map<string, Buffer>();

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return new NextResponse("Not found", { status: 404 });
  const url = new URL(req.url);
  const row = await queryOne<{ mime: string; data: Buffer; version: number; filename: string }>(
    "select mime, data, version, filename from media_assets where id=$1 and deleted_at is null",
    [id],
  );
  if (!row) return new NextResponse("Not found", { status: 404 });

  const etag = `"${id}-${row.version}-${url.searchParams.get("w") ?? "o"}"`;
  const headers: Record<string, string> = {
    ETag: etag,
    "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    "X-Content-Type-Options": "nosniff",
  };
  if (req.headers.get("if-none-match") === etag) return new NextResponse(null, { status: 304, headers });

  const isRaster = /^image\/(jpeg|png|webp|avif)$/.test(row.mime);
  const wParam = parseInt(url.searchParams.get("w") ?? "", 10);
  if (isRaster && wParam > 0) {
    const w = WIDTHS.find((x) => x >= wParam) ?? WIDTHS[WIDTHS.length - 1];
    const key = `${id}:${row.version}:${w}`;
    let out = cache.get(key);
    if (!out) {
      out = await sharp(row.data).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
      if (cache.size > 200) cache.delete(cache.keys().next().value!);
      cache.set(key, out);
    }
    return new NextResponse(new Uint8Array(out), { headers: { ...headers, "Content-Type": "image/webp" } });
  }
  if (row.mime === "image/svg+xml") headers["Content-Security-Policy"] = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
  const isImage = row.mime.startsWith("image/");
  headers["Content-Disposition"] = `${isImage ? "inline" : "attachment"}; filename="${row.filename.replace(/[^\w.\- ]/g, "_")}"`;
  return new NextResponse(new Uint8Array(row.data), { headers: { ...headers, "Content-Type": row.mime } });
}
